
/* v57: interruttori delle funzioni vocali + Gemini di riserva + registro delle frasi che sbagliano */
(function(){
  if(window.bpFeat) return;
  var F = [
    ["gemFallback", "🤖 Gemini di riserva", "Se il lettore locale non capisce la frase, la manda a Gemini (proxy) e mostra il risultato nella schermata di controllo", 1],
    ["gemAny", "🤖 Gemini anche per frasi senza numeri", "dal microfono rosso: anche una frase lunga senza quantità, se il lettore locale non la capisce, va a Gemini (più chiamate = più costo)", 0],
    ["voiceCmds", "↩️ Comandi di correzione a voce", "annulla · togli l'ultima · cambia X in Y · metti due invece di una · senza origano", 1],
    ["chefCtx", "👨‍🍳 Contesto dello chef", "come prima · uguale · altre due · senza lattosio / integrale / senza glutine sulla pizza precedente", 1],
    ["sameSentence", "🧾 Dati ordine dalla stessa frase", "nome, indirizzo, orario, pagamento e consegna/ritiro detti insieme alle pizze (anche in arabo)", 1],
    ["aliases", "🧠 Nomi appresi e popolari nel parlato", "usa «Nomi popolari» e i nomi imparati quando parli o scrivi", 1],
    ["learn", "📚 Impara dalle correzioni", "quando correggi un nome nella schermata di controllo, lo ricorda e lo condivide tra i dispositivi", 1],
    ["confColors", "🚦 Righe sicure compatte nel controllo", "nella schermata di controllo mostra solo le righe da controllare (verde ripiegato)", 1],
    ["errLog", "📊 Registro delle frasi che sbagliano", "salva le frasi corrette dopo averle capite, per migliorare il lettore", 1],
    ["micQuick", "⏱️ Scrittura più veloce (prova) · كتابة أسرع", "dal microfono 🎤 di «Nuovo»: legge l'ordine dopo 1 secondo di silenzio invece di 1,7. Se taglia le frasi a metà, spegni", 0],
    ["micCont", "⚡ Microfono continuo (prova) · ميكروفون مستمر", "dopo aver letto l'ordine, il microfono 🎤 resta in ascolto da solo finché non lo tocchi di nuovo (si ferma dopo 1 minuto senza parlare)", 0],
    ["voiceReply", "🔊 Risposta vocale breve «Ho capito: …»", "dopo il microfono rosso ripete a voce cosa ha aggiunto (es. «Ho capito: 2 Diavola, 1 Margherita senza basilico»). Se non capisce, resta zitto", 0]
  ];
  window.bpFeat = function(n){ try{ var v = localStorage.getItem("bp_feat_" + n); if(v === null){ for(var i = 0; i < F.length; i++) if(F[i][0] === n) return F[i][3] === 1; return true; } return v === "1"; }catch(e){ return true; } };
  window.bpFeatSet = function(n, on){ try{ localStorage.setItem("bp_feat_" + n, on ? "1" : "0"); }catch(e){} };
  /* ---------- registro ---------- */
  var LK = "bp_voice_log", MAXN = 400;
  function lread(){ try{ var a = JSON.parse(localStorage.getItem(LK) || "[]"); return Array.isArray(a) ? a : []; }catch(e){ return []; } }
  function lsave(a){ try{ localStorage.setItem(LK, JSON.stringify(a.slice(-MAXN))); }catch(e){} }
  window.bpLog = function(kind, said, detail){
    try{
      if(!bpFeat("errLog")) return;
      said = String(said || "").trim().slice(0, 240); if(!said) return;
      var a = lread(), now = Date.now(), last = a[a.length - 1];
      if(last && last.k === kind && last.s === said && now - last.t < 4000) return;
      a.push({t: now, k: kind, s: said, d: String(detail || "").slice(0, 200)}); lsave(a);
    }catch(e){}
  };
  var ICON = {fix: "🔁", undo: "↩️", miss: "❓", gem: "🤖", rev: "✏️"};
  function top10(){
    var m = {}, a = lread();
    a.forEach(function(e){ var k = gemNorm(e.s) || e.s; var o = m[k] || (m[k] = {s: e.s, n: 0, kinds: {}, last: 0, d: ""}); o.n++; o.kinds[e.k] = (o.kinds[e.k] || 0) + 1; if(e.t >= o.last){ o.last = e.t; o.d = e.d; o.s = e.s; } });
    return Object.keys(m).map(function(k){ return m[k]; }).sort(function(x, y){ return y.n - x.n || y.last - x.last; }).slice(0, 10);
  }
  /* ---------- tracciamento della frase detta ---------- */
  var FIX = /^(?:annulla|annullalo|undo|togli|toglimi|elimina|cancella|rimuovi|cambia|sostituisci|modifica|trasforma|al posto|invece|تراجع|الغي|شيل|غير|بدل|استبدل)/;
  var UNDO = /^(?:annulla|annullalo|undo|ripristina|تراجع|الغي)$/;
  var CTX = /^(?:come prima|uguale|uguali|altre|altri|ancora|un altra|زيها|نفسها)/;
  window.__bpSaid = null;
  function noteSaid(text){
    var t = String(text || "").trim(); if(!t) return;
    var n = ""; try{ n = norm0(t); }catch(e){ n = t.toLowerCase(); }
    if(FIX.test(n)){
      var ls = window.__bpSaid;
      if(ls && Date.now() - ls.t < 120000) bpLog(UNDO.test(n) ? "undo" : "fix", ls.text, t);
      return;
    }
    if(CTX.test(n)) return;
    window.__bpSaid = {text: t, t: Date.now()};
  }
  function norm0(t){ return arNorm(String(t).toLowerCase()).replace(/['’`]/g, " ").replace(/\s+/g, " ").trim(); }
  function looksLikeOrder(text){
    var tk = []; try{ tk = arTok(bpArDigits(text)); }catch(e){ tk = String(text).split(/\s+/); }
    if(tk.length < 3) return false;
    var l = String(text).toLowerCase();
    if(/\d/.test(l)) return true;
    if(bpFeat("gemAny")) return true;
    var hasNum = tk.some(function(w){ try{ return (typeof AR_IT_NUM !== "undefined" && AR_IT_NUM[w] != null) || (typeof AR_NUM !== "undefined" && AR_NUM[w] != null); }catch(e){ return false; } });
    return hasNum || /\b(?:vorrei|voglio|dammi|portami|prendo|ordine|mi serve|mi servono)\b|(?:عايز|هات|اديني|محتاج|اعمل|ابغى)/.test(l);
  }
  try{
    if(typeof bpAddVoiceLayer === 'function') bpAddVoiceLayer(40, function(text, next){
      var t = String(text || "").trim(), r = next(text);
      try{ noteSaid(t); }catch(e){}
      if(r === "search" && t && looksLikeOrder(t)){
        bpLog("miss", t, "nessuna pizza riconosciuta");
        var key = ""; try{ key = ((document.getElementById("geminiApiKey") || {}).value || localStorage.getItem("bp_gemini_key") || "").trim(); }catch(e){}
        if(key && bpFeat("gemFallback") && navigator.onLine !== false){
          bpLog("gem", t, "riserva dal microfono");
          try{ bpFlash("🤖 Non l'ho capita: chiedo a Gemini… · بسأل جيميناي"); }catch(e){ try{ ssToast("🤖 Chiedo a Gemini…"); }catch(_){} }
          try{ Promise.resolve(analyzeMediaOrTextWithGemini({type: "text", text: t}, key)).catch(function(e){ try{ bpWarn(e); }catch(_){} }); }catch(e){ try{ bpWarn(e); }catch(_){} }
          return "order";
        }
      }
      return r;
    });
    else console.error('[bp] bpAddVoiceLayer mancante: riserva Gemini (microfono menu) non attiva');
    if(typeof bpAddExtractLayer === 'function') bpAddExtractLayer(40, async function(useAi, next){
      try{ var ta = document.getElementById("voiceSmartInput"); if(ta && ta.value.trim()) noteSaid(ta.value); }catch(e){}
      return next(useAi);
    });
    else console.error('[bp] bpAddExtractLayer mancante: noteSaid (estrazione) non attivo');
    if(typeof bpAddArProcessLayer === 'function') bpAddArProcessLayer(30, function(text, auto, next){
      var r = next(text, auto);
      if(r === false){ try{ bpLog("miss", text, "arProcess: nessun prodotto"); }catch(e){} }
      return r;
    });
    else console.error('[bp] bpAddArProcessLayer mancante: registro miss (lettore ordini) non attivo');
  }catch(e){ try{ bpWarn(e); }catch(_){} }
  /* ---------- v58: risposta vocale breve ---------- */
  function vsnap(){
    var o = {};
    try{ cart.forEach(function(it, k){ o[k] = {n: it.name, q: it.qty, s: it.size, r: (it.removedIngs || []).slice(), a: (it.addedIngs || []).slice()}; }); }catch(e){}
    return o;
  }
  window.bpVoiceSummary = function(b, a){
    var add = [], del = [];
    Object.keys(a).forEach(function(k){
      var x = a[k], q = x.q - (b[k] ? b[k].q : 0); if(q <= 0) return;
      var isMark = function(m){ return /^\+?\s*solo\b/i.test(String(m)); }, solo = null;
      try{ solo = bpSoloKeepOf({baseName: x.n, mods: x.r.map(function(r){ return "SENZA " + r; }).concat(x.a.filter(isMark).map(function(m){ return "+" + m; }))}); }catch(e){ solo = null; }
      var adds = x.a.filter(function(m){ return !isMark(m); }), mod;
      if(solo !== null){ mod = " solo carne" + adds.concat(solo).map(function(m){ return " e " + m; }).join(""); }  /* kebab SOLO CARNE: «solo carne e salsa bianca e insalata», senza elencare i «senza» */
      else mod = (x.r.length ? " senza " + x.r.join(", ") : "") + (adds.length ? " con " + adds.join(", ") : "");
      add.push((q > 1 ? q + " " : "") + x.n + (x.s === "Maxi" ? " Maxi" : "") + mod);
    });
    Object.keys(b).forEach(function(k){
      var q = b[k].q - (a[k] ? a[k].q : 0); if(q > 0) del.push((q > 1 ? q + " " : "") + b[k].n);
    });
    var parts = [];
    if(add.length) parts.push(add.slice(0, 3).join(", ") + (add.length > 3 ? " e altro" : ""));
    if(del.length) parts.push("tolto " + del.slice(0, 2).join(", "));
    return parts.join(". ");
  };
  /* v9 · أي لمسة على الشاشة (أو زرار المايك) توقف الرد الصوتي فوراً */
  if(!window.__bpVsStop){ window.__bpVsStop = 1;
    var bpVsStopNow = function(){ try{ var s = window.speechSynthesis; if(s && (s.speaking || s.pending)) s.cancel(); }catch(e){} };
    ['pointerdown','touchstart','mousedown','keydown'].forEach(function(ev){ document.addEventListener(ev, bpVsStopNow, {capture:true, passive:true}); });
  }
  function vsay(text, extra){
    try{
      if(!bpFeat("voiceReply") || !window.speechSynthesis || !text) return;
      var ar = false; try{ ar = bpVoiceLang() === "ar-EG"; }catch(e){}
      var ss = window.speechSynthesis; ss.cancel();
      function u(t, lang){ var x = new SpeechSynthesisUtterance(t); x.lang = lang; x.rate = 1.05; x.volume = 1; return x; }
      if(ar){ ss.speak(u("فهمت", "ar-EG")); ss.speak(u(text, "it-IT")); }
      else ss.speak(u("Ho capito: " + text, "it-IT"));
    }catch(e){}
  }
  try{
    if(typeof bpAddVoiceLayer === 'function') bpAddVoiceLayer(50, function(text, next){
      window.__bpVoiceT = Date.now();
      var b = vsnap(), r = next(text);
      try{ if(r === "add"){ var sm = window.bpVoiceSummary(b, vsnap()); if(sm) vsay(sm); } }catch(e){}
      return r;
    });
    else console.error('[bp] bpAddVoiceLayer mancante: risposta vocale (microfono menu) non attiva');
    if(typeof bpAddExtractLayer === 'function') bpAddExtractLayer(50, async function(useAi, next){
      var fromMic = Date.now() - (window.__bpVoiceT || 0) < 1500, b = vsnap();
      var res = await next(useAi);
      try{
        if(fromMic){
          var g = function(id){ var x = document.getElementById(id); return x ? String(x.value || "").trim() : ""; };
          var sm = window.bpVoiceSummary(b, vsnap()), extra = [g("customer"), g("address")].filter(Boolean).join(", ");
          vsay([sm, extra].filter(Boolean).join(". "));
        }
      }catch(e){}
      return res;
    });
    else console.error('[bp] bpAddExtractLayer mancante: risposta vocale (estrazione) non attivo');
  }catch(e){ try{ bpWarn(e); }catch(_){} }
  /* ---------- schermate ---------- */
  function $(x, r){ return (r || document).querySelector(x); }
  function ago(t){ var m = Math.round((Date.now() - t) / 60000); return m < 1 ? "adesso" : m < 60 ? m + " min fa" : m < 1440 ? Math.round(m / 60) + " h fa" : Math.round(m / 1440) + " g fa"; }
  window.bpVoiceSettingsOpen = function(){
    var old = document.getElementById("bpVsBack"); if(old) old.remove();
    var back = document.createElement("div"); back.id = "bpVsBack"; back.className = "modal-backdrop";
    var key = ""; try{ key = (localStorage.getItem("bp_gemini_key") || "").trim(); }catch(e){}
    var st = key ? (key === "proxy" ? "✅ proxy sicuro attivo" : "✅ chiave Gemini presente") : "⚠️ nessuna chiave Gemini: attivala in ⚙️ AI";
    back.innerHTML = '<div class="modal" style="max-width:560px;width:96vw;max-height:92vh;overflow:auto"><h3>🎙️ Funzioni vocali · إعدادات الصوت</h3>' +
      '<div class="muted" style="margin-bottom:8px">Accendi o spegni ogni funzione. Le scelte restano su questo dispositivo. · تُحفظ الإعدادات على هذا الجهاز</div>' +
      F.map(function(f){ return '<label style="display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px solid #e1e4e8"><input type="checkbox" data-f="' + f[0] + '" style="width:24px;height:24px;min-height:0;flex:none;margin-top:2px"' + (bpFeat(f[0]) ? " checked" : "") + '><span><b>' + f[1] + '</b><br><small class="muted">' + f[2] + (f[0] === "gemFallback" ? '<br>' + st : '') + '</small></span></label>'; }).join("") +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button type="button" class="blue" id="bpVsLog">📊 Frasi che sbagliano</button><button type="button" class="purple" id="bpVsNomi">🧠 Nomi popolari</button><button type="button" class="secondary" id="bpVsBk">📦 Copia dispositivo</button><button type="button" class="secondary" id="bpVsClose">Chiudi</button></div></div>';
    document.body.appendChild(back);
    back.addEventListener("change", function(e){ var c = e.target.closest("input[data-f]"); if(c){ bpFeatSet(c.dataset.f, c.checked); try{ bpFlash((c.checked ? "✅ Attivo: " : "⏸️ Spento: ") + c.dataset.f); }catch(_){ try{ ssToast((c.checked ? "✅ Attivo: " : "⏸️ Spento: ") + c.dataset.f); }catch(__){} } } });
    $("#bpVsClose", back).onclick = function(){ back.remove(); };
    $("#bpVsNomi", back).onclick = function(){ back.remove(); bpNomiOpen(); };
    $("#bpVsBk", back).onclick = function(){ back.remove(); if(window.bpBackupOpen) window.bpBackupOpen(); };
    $("#bpVsLog", back).onclick = function(){ back.remove(); bpVoiceLogOpen(); };
    back.addEventListener("click", function(e){ if(e.target === back) back.remove(); });
  };
  window.bpVoiceLogOpen = function(){
    var old = document.getElementById("bpVlBack"); if(old) old.remove();
    var back = document.createElement("div"); back.id = "bpVlBack"; back.className = "modal-backdrop";
    function draw(){
      var t10 = top10(), total = lread().length;
      $("#bpVlBody", back).innerHTML = (bpFeat("errLog") ? "" : '<div style="color:#b42318;font-weight:700;margin-bottom:6px">⏸️ Il registro è spento: non salva nuove frasi.</div>') +
        '<div class="muted" style="margin-bottom:6px">' + total + ' eventi salvati · le 10 frasi che sbagliano di più</div>' +
        (t10.length ? t10.map(function(o, i){
          var ic = Object.keys(o.kinds).map(function(k){ return (ICON[k] || "•") + (o.kinds[k] > 1 ? "×" + o.kinds[k] : ""); }).join(" ");
          return '<div style="padding:8px 0;border-bottom:1px solid #e1e4e8"><b>' + (i + 1) + '. «' + esc(o.s) + '»</b> <span style="white-space:nowrap">' + ic + '</span><br><small class="muted">' + o.n + ' volte · ' + ago(o.last) + (o.d ? ' · ' + esc(o.d) : '') + '</small></div>';
        }).join("") : '<div class="muted">Nessuna frase sbagliata finora. 🎉</div>') +
        '<div class="muted" style="margin-top:8px"><small>🔁 corretta con un comando · ↩️ annullata · ❓ non capita · 🤖 mandata a Gemini · ✏️ corretta nel controllo</small></div>';
    }
    back.innerHTML = '<div class="modal" style="max-width:560px;width:96vw;max-height:92vh;overflow:auto"><h3>📊 Frasi che sbagliano · الجمل الغلط</h3><div id="bpVlBody"></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button type="button" class="blue" id="bpVlCopy">📋 Copia</button><button type="button" class="secondary" id="bpVlClr">🗑️ Svuota</button><button type="button" class="secondary" id="bpVlClose">Chiudi</button></div></div>';
    document.body.appendChild(back); draw();
    $("#bpVlClose", back).onclick = function(){ back.remove(); };
    $("#bpVlClr", back).onclick = function(){ if(confirm("Svuotare il registro?")){ lsave([]); draw(); } };
    $("#bpVlCopy", back).onclick = function(){
      var txt = top10().map(function(o, i){ return (i + 1) + ". «" + o.s + "» x" + o.n + " " + Object.keys(o.kinds).join("/") + (o.d ? " | " + o.d : ""); }).join("\n");
      try{ navigator.clipboard.writeText(txt || "(vuoto)"); bpFlash("📋 Copiato"); }catch(e){ try{ prompt("Copia:", txt); }catch(_){} }
    };
    back.addEventListener("click", function(e){ if(e.target === back) back.remove(); });
  };
  /* pulsanti: barra del microfono (accanto a ⚙️ AI) e Gestione Menu */
  function micLong(){
    try{
      var mic = document.getElementById("bpmMic"); if(!mic || mic.dataset.vs) return; mic.dataset.vs = "1";
      mic.title = "Cerca a voce · tieni premuto: impostazioni voce";
      var tm = null, lg = false;
      mic.addEventListener("pointerdown", function(){ lg = false; clearTimeout(tm); tm = setTimeout(function(){ lg = true; try{ bpVibrate && bpVibrate(); }catch(e){} bpVoiceSettingsOpen(); }, 700); });
      ["pointerup", "pointerleave", "pointercancel"].forEach(function(ev){ mic.addEventListener(ev, function(){ clearTimeout(tm); }); });
      mic.addEventListener("click", function(e){ if(lg){ lg = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
    }catch(e){}
  }
  function addBtns(){
    micLong();
    try{
      var ai = document.querySelector('button[title="Impostazioni AI Gemini"]');
      if(ai && !document.getElementById("bpVsBtn")){ var b = document.createElement("button"); b.id = "bpVsBtn"; b.type = "button"; b.className = "secondary btn-sm"; b.style.padding = "7px 10px"; b.title = "Funzioni vocali"; b.textContent = "🎙️ Voce"; b.onclick = bpVoiceSettingsOpen; ai.after(b); }
      if(ai && !document.getElementById("bpBkBtn")){ var bk = document.createElement("button"); bk.id = "bpBkBtn"; bk.type = "button"; bk.className = "secondary btn-sm"; bk.style.padding = "7px 10px"; bk.title = "Copia dispositivo"; bk.textContent = "📦 Copia"; bk.onclick = function(){ if(window.bpBackupOpen) window.bpBackupOpen(); }; var vb0 = document.getElementById("bpVsBtn"); (vb0 || ai).after(bk); }
      var nb = document.querySelector('#menuTab button[onclick="bpNomiOpen()"]');
      if(nb && !document.getElementById("bpVsBtn2")){ var b2 = document.createElement("button"); b2.id = "bpVsBtn2"; b2.type = "button"; b2.className = "blue"; b2.textContent = "🎙️ Funzioni vocali"; b2.onclick = bpVoiceSettingsOpen; nb.after(b2); }
    }catch(e){}
  }
  addBtns(); setTimeout(addBtns, 1500); setInterval(addBtns, 4000);
})();
