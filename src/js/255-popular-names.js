
/* v56: schermata «Nomi popolari»: nomi/abbreviazioni dello chef (la solita, la boscaiola...) salvati in «nomi appresi» e condivisi tra i dispositivi */
(function(){
  if(window.bpNomiOpen) return;
  var BLOCK = /^(?:annulla|togli|elimina|cancella|rimuovi|cambia|sostituisci|metti|aggiungi|senza|uguale|uguali|come prima|altre|altri|ancora|undo)$/;
  function $(x, r){ return (r || document).querySelector(x); }
  function kind(v){ v = String(v); return v.indexOf("ing:") === 0 ? "ing" : v.indexOf("txt:") === 0 ? "txt" : "prod"; }
  /* b38.478: نفس الفحص والحفظ من هنا ومن شاشة الصنف (425) */
  function LL(a, b){ return window.bpL ? bpL(a, b) : a; }
  function check(key, menu){
    var k = gemNorm(key);
    if(!k || k.length < 2) return LL("Scrivi come lo dici (almeno 2 lettere)", "اكتب بتقوله إزاي (حرفين على الأقل)");
    if(BLOCK.test(k)) return LL("«" + key + "» è una parola di comando: scegline un'altra", "«" + key + "» كلمة أمر، اختار غيرها");
    if(!k.split(" ").some(function(w){ return w.length >= 3 && !GEM_STOP.has(w); })) return LL("Nome troppo generico: usa almeno una parola vera", "اسم عام قوي، استعمل كلمة واضحة");
    if(menu.some(function(p){ return gemNorm(p.name) === k; })) return LL("«" + key + "» è già il nome di un prodotto", "«" + key + "» اسم صنف موجود");
    return "";
  }
  window.bpNomiAdd = function(key, pid){ var bad = check(String(key || "").trim(), getActiveMenu()); if(bad) return bad; var a = gemAliasRaw(); a[gemNorm(key)] = {p: String(pid), u: Date.now()}; gemAliasSaveRaw(a); gemAliasSync(); return ""; };
  window.bpNomiOpen = function(){
    var old = document.getElementById("bpNomiBack"); if(old) old.remove();
    var menu = []; try{ menu = getActiveMenu(); }catch(e){}
    var ings = []; try{ ings = ingUnique(getAllKnownIngredients()); }catch(e){}
    var back = document.createElement("div"); back.id = "bpNomiBack"; back.className = "modal-backdrop";
    var opts = menu.map(function(p){ return '<option value="' + esc(p.id) + '">' + esc(p.name) + (p.category ? ' · ' + esc(p.category) : '') + '</option>'; }).join("");
    back.innerHTML = '<div class="modal" id="bpNomi" style="max-width:560px;width:96vw;max-height:92vh;overflow:auto">' +
      '<h3>🧠 Nomi popolari · أسماء شعبية</h3>' +
      '<div class="muted" style="margin-bottom:8px">Insegna al programma come chiami le cose. Vale a voce e con l\'AI, e si sincronizza tra i dispositivi. · علّم البرنامج أسماءك للأصناف</div>' +
      '<label style="display:block;margin-bottom:6px">Come lo dici?<input id="bpNomiKey" placeholder="es. la boscaiola · la solita · la quattro" autocomplete="off"></label>' +
      '<label style="display:block;margin-bottom:6px">Cosa significa?<select id="bpNomiType"><option value="prod">🍕 Un prodotto del menu</option><option value="ing">🧂 Un ingrediente</option><option value="txt">💬 Una frase intera (es. «due margherita e una coca»)</option></select></label>' +
      '<div id="bpNomiProdBox"><select id="bpNomiProd"><option value="">— scegli il prodotto —</option>' + opts + '</select></div>' +
      '<div id="bpNomiIngBox" style="display:none"><input id="bpNomiIng" list="bpNomiIngList" placeholder="ingrediente" autocomplete="off"><datalist id="bpNomiIngList">' + ings.map(function(x){ return '<option value="' + esc(x) + '">'; }).join("") + '</datalist></div>' +
      '<div id="bpNomiTxtBox" style="display:none"><input id="bpNomiTxt" placeholder="es. due margherita e una coca" autocomplete="off"></div>' +
      '<div id="bpNomiErr" style="color:#b42318;font-weight:700;min-height:20px;margin:6px 0"></div>' +
      '<div style="display:flex;gap:8px;margin-bottom:12px"><button type="button" class="green" id="bpNomiSave">💾 Salva</button><button type="button" class="secondary" id="bpNomiClose">Chiudi</button></div>' +
      '<div id="bpNomiList"></div></div>';
    document.body.appendChild(back);
    var typ = $("#bpNomiType", back);
    function showType(){ var v = typ.value; $("#bpNomiProdBox", back).style.display = v === "prod" ? "" : "none"; $("#bpNomiIngBox", back).style.display = v === "ing" ? "" : "none"; $("#bpNomiTxtBox", back).style.display = v === "txt" ? "" : "none"; }
    typ.onchange = showType;
    function paint(){
      var es = gemAliasEntries().map(function(e){ return {e: e, lb: gemAliasLabel(e.p, menu)}; }).filter(function(x){ return x.lb; });
      $("#bpNomiList", back).innerHTML = '<div style="font-weight:800;margin-bottom:4px">Salvati (' + es.length + ')</div>' + (es.length ? es.map(function(x){
        return '<div class="gem-al" style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #e1e4e8"><span>«' + esc(x.e.k) + '» → ' + esc(x.lb) + '</span><button type="button" class="secondary" data-k="' + esc(x.e.k) + '" style="min-height:34px;width:38px;flex:none">✕</button></div>';
      }).join("") : '<div class="muted">Ancora nessun nome salvato.</div>');
      try{ gemAliasPaint(); }catch(e){}
    }
    function err(m){ $("#bpNomiErr", back).textContent = m || ""; }
    $("#bpNomiSave", back).onclick = function(){
      var key = $("#bpNomiKey", back).value.trim(), k = gemNorm(key), v = typ.value, val = "";
      var bad = check(key, menu); if(bad){ err(bad); return; }
      if(v === "prod"){ val = $("#bpNomiProd", back).value; if(!val){ err("Scegli il prodotto"); return; } }
      else if(v === "ing"){ var ig = $("#bpNomiIng", back).value.trim(); if(!ig){ err("Scrivi l'ingrediente"); return; } val = "ing:" + ig; }
      else { var tx = $("#bpNomiTxt", back).value.trim(); if(tx.length < 3){ err("Scrivi la frase"); return; } if(gemNorm(tx).indexOf(k) >= 0){ err("La frase non può contenere il nome stesso"); return; } val = "txt:" + tx; }
      err("");
      var a = gemAliasRaw(); a[k] = {p: val, u: Date.now()}; gemAliasSaveRaw(a); gemAliasSync();
      $("#bpNomiKey", back).value = ""; $("#bpNomiProd", back).value = ""; $("#bpNomiIng", back).value = ""; $("#bpNomiTxt", back).value = "";
      try{ ssToast("✅ Salvato: «" + key + "»"); }catch(e){}
      paint();
    };
    $("#bpNomiList", back).onclick = function(e){ var b = e.target.closest("button[data-k]"); if(b){ gemAliasDel(b.dataset.k); paint(); } };
    $("#bpNomiClose", back).onclick = function(){ back.remove(); };
    back.addEventListener("click", function(e){ if(e.target === back) back.remove(); });
    showType(); paint();
  };
})();
