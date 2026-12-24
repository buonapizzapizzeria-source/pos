/* ===== b38.493 · الطباعة الافتراضية =====
   كانت طريقة الطباعة (مباشرة من التطبيق / RawBT) محفوظة على الجهاز بس وافتراضيها فاضي، فأي نسخة جديدة أو تخزين اتمسح = بترجع RawBT.
   دلوقتي: جوه تطبيقنا الافتراضي هو الطباعة المباشرة على طابعة المحل، والاختيار بيتثبّت (الجهاز + إعدادات المحل المشتركة) وبيرجع لوحده بعد أي تحديث. RawBT بس لو انت اخترته وثبّته.
   المكان: مصمّم الوصل ← الطباعة. */
(function(){
 'use strict';
 var W = window, DP = W.bpDirectPrint; if(!DP || W.bpPrintDef) return; var K = 'bp_print_pin';
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function get(k, d){ try{ return W.TemplateConfig.get(k, d); }catch(e){ return d; } }
 function js(s){ try{ return typeof s === 'string' ? JSON.parse(s || 'null') : s; }catch(e){ return null; } }
 function pin(){ var a = null; try{ a = js(localStorage.getItem(K)); }catch(e){} return a; }
 function shop(){ return js(get('ops.printDef', '')); }
 /* مساحة المتصفح لو مليانة الحفظ كان بيفشل في صمت: بنفضّي كاش بيرجع لوحده ونحفظ تاني */
 function put(k, v){ try{ localStorage.setItem(k, v); return true; }catch(e){ ['bp_gemini_models_v53', 'bp_giro_geo_v1', 'bp_crm_streets_v7', 'bp_crm_customers_v7'].forEach(function(x){ try{ localStorage.removeItem(x); }catch(z){} }); try{ localStorage.setItem(k, v); return true; }catch(z){ return false; } } }
 function now(){ var c = DP.cfg; return {tr: c.transport || '', app: DP.app.cfg(), img: c.appImg === 1 ? 1 : 0, cols: c.cols, dots: c.dots, on: DP.active() ? 1 : 0}; }
 function useApp(a, img){ if(a && !a.ip && a.kind !== 'bt' && a.kind !== 'usb') a = Object.assign({}, a, {ip: get('ops.printerIp', '')}); if(!a || (a.kind || 'lan') === 'lan' && !a.ip) return false; if(img != null) DP.cfg.appImg = img; DP.app.set(a); return true; }
 /* تتنادى أول ما البرنامج يفتح وكل ما ترجع له */
 function hold(){
  var p = pin(), s = shop(), c = DP.cfg; if(!DP.app.can()) return false;
  if(p && p.tr && p.tr !== 'app') return false; /* انت مثبّت حاجة تانية على الجهاز ده */
  var w = p || s && s.tr === 'app' && s || {tr: 'app', app: DP.app.cfg()}; if(c.transport === 'app' && DP.active() && (!p || JSON.stringify(DP.app.cfg()) === JSON.stringify(p.app))) return false;
  if(p && p.cols){ c.cols = p.cols; c.dots = p.dots || c.dots; } return useApp(w.app, w.img);
 }
 function save(){ var n = now(), ok = put(K, JSON.stringify(n)); put('bp_direct_cfg', JSON.stringify(DP.cfg)); if(n.tr === 'app') try{ if(W.BP_ROLE === 'manager') W.TemplateConfig.set('ops.printDef', JSON.stringify(n)); }catch(e){} return ok; }
 function nm(n){ return n.tr === 'app' ? '📱 ' + L('Diretta dall’app', 'مباشرة من التطبيق') + ' → ' + (n.app.kind === 'bt' ? n.app.name || 'Bluetooth' : n.app.kind === 'usb' ? 'USB' : n.app.ip) : n.tr ? {rawbt: 'RawBT', usb: 'USB', ble: 'Bluetooth', wifi: 'WiFi', serial: 'Seriale'}[n.tr] || n.tr : L('Metodo del browser', 'طباعة المتصفح'); }
 function droid(){ return /Android/i.test(navigator.userAgent) && !DP.app.can(); }
 function wantApp(){ var s = shop(); return !!(s && s.tr === 'app' || get('ops.printerIp', '')); }
 function card(style){
  var n = now(), p = pin(), same = p && p.tr === n.tr && JSON.stringify(p.app) === JSON.stringify(n.app);
  return '<div class="rcz-def' + (same ? ' ok' : '') + '"><b>' + (same ? '📌 ' + L('Stampa predefinita', 'الطباعة الافتراضية') : L('Stampa adesso', 'الطباعة دلوقتي')) + '</b><p><bdi>' + E(nm(n)) + '</bdi></p><p>🧾 ' + L('Modello: ', 'الشكل: ') + '<bdi>' + E(style) + '</bdi></p>' + (same ? '<small>✓ ' + L('Resta così dopo ogni aggiornamento', 'ثابتة بعد أي تحديث') + '</small>' : '<button type="button" class="rcz-go" data-a="pin">📌 ' + L('Rendila predefinita', 'خلّيها الافتراضية') + '</button>') +
   (droid() && wantApp() ? '<small class="w">⚠️ ' + L('Sei in Chrome, non nella nostra app: da qui si può solo RawBT. Apri l’app ' + E(bpBrandName()) + ' per la stampa diretta.', 'انت فاتح من كروم مش من تطبيقنا: من هنا RawBT بس. افتح التطبيق للطباعة المباشرة.') + '</small>' : '') + '</div>';
 }
 var told = false;
 if(typeof bpAddPrintReceiptLayer === 'function') bpAddPrintReceiptLayer(25, function(f, next){
  if(f === '80mm'){ hold(); if(!told && droid() && wantApp() && (DP.cfg.transport === 'rawbt' || !DP.active())){ told = true; try{ bpFlash(L('Sei in Chrome: stampa con RawBT. Per la stampa diretta apri la nostra app.', 'انت فاتح من كروم: الطباعة بـRawBT. للطباعة المباشرة افتح تطبيقنا.')); }catch(e){} } }
  return next(f);
 });
 hold(); [1200, 4000].forEach(function(t){ setTimeout(hold, t); }); document.addEventListener('visibilitychange', function(){ if(!document.hidden) hold(); });
 try{ navigator.storage && navigator.storage.persist && navigator.storage.persist(); }catch(e){}
 W.bpPrintDef = {hold: hold, save: save, card: card, pin: pin, now: now, name: nm};
})();
