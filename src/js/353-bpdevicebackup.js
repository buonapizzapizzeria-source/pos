/* b38.217 · 📦 Copia dispositivo: esporta/importa le impostazioni locali (localStorage) in un file JSON.
   Esclusi per sicurezza: chiavi/segreti/token/PIN/email/push e cache grandi o che si sincronizzano (ordini, clienti, log voce, qs_learn). RawBT e dati su Supabase NON sono inclusi. */
(function(){
  if(window.bpBackupOpen) return;
  var DENY = /key|secret|token|pass|pin|auth|push|email|vapid|^sb-|supabase|bp_sb_|@/i;
  /* b38.220: بس إعدادات. أي داتا تشغيلية أو كاش أو بيانات زباين/موظفين/فلوس مش بتتحفظ (وبالتالي ما بترجعش قديمة عند الاستيراد) */
  var BIG = /^(bp_orders_v1|bp_cust|bp_crm_|bp_voice_log|bp_voice_unk_log|bp_vl_|bp_qs_learn_v1|bp_top_cache|bp_giro_geo_v1|bp_ss_hist|bp_menu_desc_backup_|bp_counted_cash_|bp_tick_|bp_review_sent|bp_device_id|bp_cd_|bp_ph_|bp_cassa_days|bp_menu_cache|bp_c_menu|bp_geo_cache|bp_rated_|bp_printed_v1|bp_rank_v2|bp_seq_v1|bp_bagok|bp_curtain_log|bp_ct_snooze|bp_solo_alerted|bp_calls_seen|bp_pp_meta|bp_pubx_hash|bp_held_v2|bp_q_|bp_v_q|bp38_|bp36_purchases|bp_quick_wages|bp_gemini_models|bp_upd_tried|bp_dup_ok|bp_plan_fri|bp_ar_meta|bp_menu_aliases|bp_streets_ok|bp_cc_seen|bp_ann_done|bp_giri_routes|bp_shift_view|bp_prebake|bp_postbake|bp_par_v1|bp_ib|bp_pz_local|bp_wa_chips)/;
  var MAXV = 60000;
  function ok(k){ return /^bp/.test(k) && !DENY.test(k) && !BIG.test(k); }
  function collect(){
    var o = {};
    try{ for(var i = 0; i < localStorage.length; i++){ var k = localStorage.key(i); if(!ok(k)) continue; var v = localStorage.getItem(k); if(v != null && v.length <= MAXV) o[k] = v; } }catch(e){}
    return o;
  }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  function flash(t){ try{ bpFlash(t); }catch(e){ try{ ssToast(t); }catch(_){} } }
  function exportNow(){
    var data = collect(), n = Object.keys(data).length;
    var pkg = {app: "buona-pos", kind: "device-settings", v: 1, build: String(window.BP_BUILD || ""), at: new Date().toISOString(), count: n, data: data};
    var d = new Date(), pad = function(x){ return (x < 10 ? "0" : "") + x; };
    var name = "pos-backup-" + d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + ".json";
    var blob = new Blob([JSON.stringify(pkg, null, 1)], {type: "application/json"});
    try{
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
      setTimeout(function(){ try{ URL.revokeObjectURL(a.href); a.remove(); }catch(e){} }, 4000);
      flash("📦 Salvato: " + name + " (" + n + " impostazioni) · اتحفظ في التنزيلات");
    }catch(e){ flash("⚠️ Salvataggio non riuscito"); }
  }
  function importFile(file, back){
    var rd = new FileReader();
    rd.onload = function(){
      var pkg; try{ pkg = JSON.parse(String(rd.result || "")); }catch(e){ pkg = null; }
      if(!pkg || pkg.app !== "buona-pos" || pkg.kind !== "device-settings" || !pkg.data || typeof pkg.data !== "object"){ flash("⚠️ File non valido · الملف مش نسخة جهاز"); return; }
      var cur = collect(), add = [], chg = [], skipped = 0;
      Object.keys(pkg.data).forEach(function(k){
        if(!ok(k) || typeof pkg.data[k] !== "string" || pkg.data[k].length > MAXV){ skipped++; return; }
        if(!(k in cur)) add.push(k); else if(cur[k] !== pkg.data[k]) chg.push(k);
      });
      var box = back.querySelector("#bpBkBody");
      box.innerHTML = '<div style="padding:8px 0"><b>' + esc(file.name) + '</b><br><small class="muted">' + esc(pkg.at || "") + ' · ' + esc(pkg.build || "") + '</small></div>' +
        '<div style="padding:8px;border-radius:8px;background:#f1f5f9;margin:6px 0">➕ Nuove: <b>' + add.length + '</b> · ✏️ Diverse: <b>' + chg.length + '</b> · saltate: ' + skipped + '</div>' +
        (chg.length ? '<details><summary>Cosa cambia</summary><small>' + chg.slice(0, 40).map(esc).join(' · ') + (chg.length > 40 ? ' …' : '') + '</small></details>' : '') +
        '<div class="muted" style="margin:8px 0"><small>Le altre impostazioni restano com\'è. Dopo l\'importazione la pagina si ricarica. · هيتعمل ريفريش بعد الاستيراد</small></div>' +
        '<div style="display:flex;gap:8px"><button type="button" class="blue" id="bpBkGo">✅ Importa ora</button><button type="button" class="secondary" id="bpBkNo">Annulla</button></div>';
      back.querySelector("#bpBkNo").onclick = function(){ back.remove(); };
      back.querySelector("#bpBkGo").onclick = function(){
        var n = 0; Object.keys(pkg.data).forEach(function(k){ if(ok(k) && typeof pkg.data[k] === "string" && pkg.data[k].length <= MAXV){ try{ localStorage.setItem(k, pkg.data[k]); n++; }catch(e){} } });
        flash("✅ Importate " + n + " impostazioni · بيتعمل ريفريش"); setTimeout(function(){ location.reload(); }, 900);
      };
    };
    rd.readAsText(file);
  }
  window.bpBackupOpen = function(){
    var old = document.getElementById("bpBkBack"); if(old) old.remove();
    var back = document.createElement("div"); back.id = "bpBkBack"; back.className = "modal-backdrop";
    var n = Object.keys(collect()).length;
    back.innerHTML = '<div class="modal" style="max-width:520px;width:96vw;max-height:92vh;overflow:auto"><h3>📦 Copia dispositivo · نسخة الجهاز</h3>' +
      '<div class="muted" style="margin-bottom:8px">Impostazioni di questo dispositivo (' + n + '): voce, funzioni attive, stampa, aspetto. · إعدادات الجهاز ده</div>' +
      '<div id="bpBkBody"><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="blue" id="bpBkEx">⬇️ Salva file</button><button type="button" class="purple" id="bpBkIm">📥 Importa file</button><button type="button" class="secondary" id="bpBkCl">Chiudi</button></div>' +
      '<div class="muted" style="margin-top:10px"><small>Non include: chiavi e password, PIN, email, ordini, clienti, log voce, impostazioni di RawBT (stanno nell\'app RawBT). Fai uno screenshot di RawBT a parte. · مفيش مفاتيح سرية ولا إعدادات RawBT</small></div></div>' +
      '<input type="file" id="bpBkFile" accept=".json,application/json" style="display:none"></div>';
    document.body.appendChild(back);
    back.querySelector("#bpBkEx").onclick = exportNow;
    back.querySelector("#bpBkIm").onclick = function(){ back.querySelector("#bpBkFile").click(); };
    back.querySelector("#bpBkFile").onchange = function(){ var f = this.files && this.files[0]; if(f) importFile(f, back); };
    back.querySelector("#bpBkCl").onclick = function(){ back.remove(); };
    back.addEventListener("click", function(e){ if(e.target === back) back.remove(); });
  };
})();
