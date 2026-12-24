
/* ===================== b38.8 · Impostazioni: predefiniti ordine, dizionario vocale, sincronizzazione sicura =====================
   - Predefiniti: TemplateConfig (ops.defaultOrderType/defaultPayment/prepMinutes/localDeliveryFee/localFreeFrom/printOnSave).
     Valore salvato su questo dispositivo / in shop_settings; se vuoto vale config/tenant.js (fillEmpty del motore).
   - Dizionario: base in sola lettura (window.bpVoiceDict) + voice.custom (TemplateConfig.setList) + nomi appresi (gemAlias*) e correzioni (bpVoiceCorr).
   - shop_settings: scrittura con la sessione del dipendente (TemplateConfig.setAuthProvider), mai con la chiave anon.
   - Stampa al salvataggio: livello 5 di bpAddSaveLayer (dentro tutti gli altri), solo ordini nuovi e se 🖨️ Auto è spento.
   Nessun livello/hook esistente toccato. */
try{(function(){
 if(window.__bp388) return; window.__bp388 = 1;
 var TC = window.TemplateConfig;
 function warn(e){ try{ bpWarn(e); }catch(_){ console.warn('[b38.8]', e); } }
 function $(i){ return document.getElementById(i); }
 function esc(x){ return String(x == null ? '' : x).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function cfg(p, d){ try{ var v = TC.get(p, d); return v == null ? d : v; }catch(e){ return d; } }
 function setc(p, v){ try{ return !!TC.set(p, v); }catch(e){ warn(e); return false; } }
 function toast(m){ try{ ssToast(m); }catch(e){} }
 function menu(){ try{ return getActiveMenu() || []; }catch(e){ return []; } }

 /* ---------- 1) sessione del dipendente per shop_settings ---------- */
 function staffToken(){
  try{
   if(typeof sb === 'undefined' || !sb || !sb.auth || !sb.auth.getSession) return Promise.resolve(null);
   return Promise.resolve(sb.auth.getSession()).then(function(r){ var s = r && r.data && r.data.session; return s && s.access_token ? s.access_token : null; }, function(){ return null; });
  }catch(e){ return Promise.resolve(null); }
 }
 if(TC && typeof TC.setAuthProvider === 'function') TC.setAuthProvider(staffToken);
 var SYNC = {state: TC && TC.syncPending && TC.syncPending() ? 'pending' : 'idle', at: null, err: ''};
 window.addEventListener('tpl:sync', function(e){
  var d = (e && e.detail) || {};
  if(d.ok){ SYNC = {state: 'ok', at: new Date(), err: ''}; }
  else if(d.reason === 'auth'){ SYNC = {state: 'auth', at: new Date(), err: ''}; }
  else SYNC = {state: 'err', at: new Date(), err: String(d.error || '')};
  paintSync();
 });
 var first = true, busy = false;
 function tick(force){
  if(!TC || typeof TC.sync !== 'function' || busy) return;
  staffToken().then(function(t){
   if(!t) return;
   if(!(first || force || (TC.syncPending && TC.syncPending()))) return;
   first = false; busy = true;
   Promise.resolve(TC.sync()).then(function(r){ if(r && r.ok && !(TC.syncPending && TC.syncPending())){ if(SYNC.state !== 'ok') SYNC = {state: 'ok', at: new Date(), err: ''}; } paintSync(); refreshCards(); }, warn).then(function(){ busy = false; });
  });
 }
 setTimeout(tick, 4000);
 setInterval(function(){ tick(false); }, 20000);
 document.addEventListener('visibilitychange', function(){ if(!document.hidden) tick(true); });
 function syncText(){
  var pend = TC && TC.syncPending && TC.syncPending(), url = cfg('backend.supabaseUrl', '');
  if(!url) return ['warn', '📱 Solo su questo dispositivo (Supabase non configurato) · محفوظ على الجهاز بس'];
  if(SYNC.state === 'ok' && !pend) return ['ok', '☁️ Sincronizzato con Supabase' + (SYNC.at ? ' alle ' + SYNC.at.toLocaleTimeString('it-IT', {hour: '2-digit', minute: '2-digit'}) : '') + ' · اتزامن'];
  if(SYNC.state === 'auth') return ['warn', '📱 Salvato su questo dispositivo: si invia dopo l\'accesso del dipendente · محفوظ على الجهاز، وهيترفع بعد دخول الموظف'];
  if(SYNC.state === 'err'){
   var e = SYNC.err;
   if(/PGRST205|shop_settings/.test(e)) return ['err', '⚠️ Tabella shop_settings mancante: esegui sql/b38.8_shop_settings.sql · الجدول مش موجود، نفّذ الـSQL'];
   if(/42501|row-level|permission|403|401/i.test(e)) return ['err', '⚠️ Permesso negato (RLS): solo il personale può salvare · الحفظ للموظفين بس'];
   return ['err', '⚠️ Non sincronizzato: ' + e.slice(0, 120)];
  }
  if(pend) return ['warn', '⏳ Modifiche in attesa di invio · تعديلات مستنية الرفع'];
  return ['', '☁️ Impostazioni del locale (Supabase) · base: config/tenant.js'];
 }
 function paintSync(){
  var st = syncText();
  Array.prototype.forEach.call(document.querySelectorAll('.bp388-sync'), function(el){ bpW.cn(el, 'bp388-st bp388-sync ' + st[0]); bpW.txt(el, st[1]); });
 }

 /* ---------- 2) card «Predefiniti e comportamento ordine» ---------- */
 var TYPES = [['auto', 'Auto: Consegna se c\'è un indirizzo, se no Asporto · تلقائي'], ['Asporto', '🛍️ Asporto · تيك أواي'], ['Tavolo', '🍽️ Tavolo · طاولة'], ['Consegna', '🛵 Consegna · توصيل'], ['none', 'Non toccare · سيبه زي ما هو']];
 var PAYS = [['Contanti', '💵 Contanti'], ['Carta', '💳 Carta / POS'], ['Satispay', '📱 Satispay (registrato come Carta/POS)'], ['none', 'Non specificato · سيبه زي ما هو']];
 function normType(v){ v = String(v || '').trim(); if(!v || v.toLowerCase() === 'auto') return 'auto'; var l = v.toLowerCase(); if(l === 'asporto' || l === 'ritiro') return 'Asporto'; if(l === 'tavolo') return 'Tavolo'; if(l === 'consegna') return 'Consegna'; return 'none'; }
 function normPay(v){ v = String(v || '').trim(); if(!v) return 'Contanti'; return ['Contanti', 'Carta', 'Satispay'].indexOf(v) >= 0 ? v : 'none'; }
 function feeOptions(){
  var s = $('deliveryFeeSelect'), out = [];
  if(s) Array.prototype.forEach.call(s.options, function(o){ out.push([o.value, o.textContent.replace(/\s+/g, ' ').trim()]); });
  if(!out.length) [0, 1, 1.5, 2, 2.5, 3].forEach(function(v){ out.push([String(v), '€ ' + v.toFixed(2).replace('.', ',')]); });
  return out;
 }
 function opt(list, cur){ return list.map(function(o){ return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(cur) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); }
 function savePrep(v){
  setc('ops.prepMinutes', v);
  try{
   if(typeof sb === 'undefined' || !sb) return Promise.resolve(false);
   return Promise.resolve(sb.from('bp36_data').upsert({key: 'prep_settings', data: {cfg: {min: v}}, updated_at: new Date().toISOString()})).then(function(r){
    var i = $('bpPrep_min'); if(i) i.value = v;
    return !(r && r.error);
   }, function(){ return false; });
  }catch(e){ warn(e); return Promise.resolve(false); }
 }
 function defCard(){
  var c = document.createElement('div'); c.className = 'bp-set-card'; c.id = 'bp388Def'; c.style.borderTopColor = '#7c3aed';
  c.innerHTML = '<div class="bp-set-head"><span class="bp-set-ico" style="background:#f4f3ff;color:#7c3aed">⚙️</span><h3>Predefiniti e comportamento ordine · الافتراضيات وسلوك الطلب</h3></div>'
   + '<p class="bp-set-desc">Valgono per ogni ordine nuovo (solo i campi che il cassiere non ha toccato; quello che si dice a voce vince). Si salvano sul dispositivo e in Supabase per tutti i dispositivi; se vuoti vale config/tenant.js.</p>'
   + '<div class="bp388-sync bp388-st"></div>'
   + '<label class="bp388-row">Tipo ordine predefinito · نوع الطلب<select id="bp388Type"></select></label>'
   + '<label class="bp388-row">Pagamento predefinito · طريقة الدفع<select id="bp388Pay"></select></label>'
   + '<label class="bp388-row">Tempo medio di preparazione (minuti, 5–180) · وقت التحضير<input id="bp388Prep" type="number" min="5" max="180" step="1" inputmode="numeric"></label>'
   + '<div class="bp388-two"><label class="bp388-row">Consegna nel paese · رسوم التوصيل<select id="bp388Fee"></select></label>'
   + '<label class="bp388-row">Gratis da € · مجاني من<input id="bp388Free" type="number" min="0" max="200" step="0.5" inputmode="decimal"></label></div>'
   + '<p class="bp388-note">Consegna = 0 spegne la regola automatica. Fuori paese restano le regole attuali.</p>'
   + '<label class="bp388-chk"><input id="bp388Print" type="checkbox"><span>Stampa la ricevuta da sola quando salvo un ordine nuovo · طباعة تلقائية عند الحفظ<small id="bp388PrintNote" class="bp388-note" style="display:block"></small></span></label>'
   + '<label class="bp388-row" style="display:none"><b>STILE RICEVUTA PREDEFINITO · شكل الإيصال الافتراضي</b><select id="bp388RcStyle" style="font-weight:900"><option value="compact">Compatto (nuovo) · المدمج الجديد</option><option value="ibrido1">Ibrido 1 · مثل Ibrido 2 + السنسة والإضافات بخط القلم</option><option value="ibrido2">Ibrido 2 · قريب من الكلاسيكو (علامات كبيرة)</option><option value="legacy">Classico (emergenza) · القديم الأصلي</option><option value="omar">OMAR · foglio pizzaiolo + foglio rider · شكل عمر</option><option value="uno">UNO · nuovo scontrino (dall’app) · الإيصال الجديد</option></select><small class="bp388-note" style="display:block">Classico = torna subito al vecchio codice (ricevuta + comanda) · الكلاسيك = رجوع فوري للقديم 100%</small></label>'
   + '<label class="bp388-chk"><input id="bp388Qr" type="checkbox"><span>QR mappa nella ricevuta di consegna · QR الخريطة في إيصال التوصيل<small class="bp388-note" style="display:block">Spegnilo per stampare più veloce · اقفله لو عايز طباعة أسرع</small></span></label>'
   + '<div id="bp388DefSt" class="bp388-st" style="display:none"></div>'
   + '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" id="bp388SyncNow" style="min-height:44px;font-weight:900">☁️ Invia ora a tutti i dispositivi · ارفع الآن</button></div>';
  return c;
 }
 function say(id, cls, t){ var e = $(id); if(!e) return; e.style.display = t ? '' : 'none'; e.className = 'bp388-st ' + cls; e.textContent = t; }
 function fillDef(){
  var ty = $('bp388Type'); if(!ty) return;
  if(document.activeElement && /^bp388/.test(document.activeElement.id)) return;
  ty.innerHTML = opt(TYPES, normType(cfg('ops.defaultOrderType', '')));
  $('bp388Pay').innerHTML = opt(PAYS, normPay(cfg('ops.defaultPayment', '')));
  $('bp388Prep').value = Number(cfg('ops.prepMinutes', 20)) || 20;
  var fo = feeOptions(), fv = String(Number(cfg('ops.localDeliveryFee', 0)) || 0);
  if(!fo.some(function(o){ return String(Number(o[0])) === fv; })) fo.push([fv, '€ ' + Number(fv).toFixed(2).replace('.', ',')]);
  $('bp388Fee').innerHTML = opt(fo.map(function(o){ return [String(Number(o[0])), o[1]]; }), fv);
  $('bp388Free').value = Number(cfg('ops.localFreeFrom', 0)) || 0;
  $('bp388Print').checked = cfg('ops.printOnSave', false) === true;
  if($('bp388Qr')) $('bp388Qr').checked = cfg('ops.receiptQr', true) !== false;
  if($('bp388RcStyle')) $('bp388RcStyle').value = (function(v){ return (v === 'legacy' || v === 'ibrido1' || v === 'ibrido2' || v === 'custom' || v === 'omar' || v === 'uno') ? v : 'compact'; })(cfg('ops.receiptStyle', 'compact'));
  var n = $('bp388PrintNote'), ap = false, view = false;
  try{ ap = localStorage.getItem('bp_auto_print') === '1'; }catch(e){}
  try{ view = window.DeviceRole && DeviceRole.get && DeviceRole.get() === 'view'; }catch(e){}
  if(n) n.textContent = view ? 'Questo è un dispositivo «Monitoraggio»: qui non stampa.' : (ap ? 'Su questo dispositivo «🖨️ Auto» è acceso: stampa già lui, niente doppia stampa.' : 'Solo ordini nuovi (non le modifiche), sul dispositivo che salva.');
 }
 function bindDef(){
  $('bp388Type').onchange = function(){ var v = this.value; setc('ops.defaultOrderType', v) ? say('bp388DefSt', 'ok', '✅ Tipo predefinito: ' + this.options[this.selectedIndex].text) : say('bp388DefSt', 'err', '❌ Non salvato'); };
  $('bp388Pay').onchange = function(){ var v = this.value; setc('ops.defaultPayment', v) ? say('bp388DefSt', 'ok', '✅ Pagamento predefinito: ' + this.options[this.selectedIndex].text) : say('bp388DefSt', 'err', '❌ Non salvato'); };
  $('bp388Prep').onchange = function(){
   var v = Math.round(parseFloat(String(this.value).replace(',', '.')));
   if(!(v >= 5 && v <= 180)){ say('bp388DefSt', 'err', '⚠️ Inserisci un numero tra 5 e 180'); return; }
   this.value = v; say('bp388DefSt', '', 'Salvataggio…');
   savePrep(v).then(function(ok){ say('bp388DefSt', ok ? 'ok' : 'warn', ok ? '✅ Preparazione: ' + v + ' min (anche nella pagina tracking)' : '📱 Salvato qui (' + v + ' min); la pagina tracking si aggiorna dopo l\'accesso'); });
  };
  $('bp388Fee').onchange = function(){ var v = Number(this.value) || 0; setc('ops.localDeliveryFee', v); say('bp388DefSt', 'ok', v > 0 ? '✅ Consegna nel paese: € ' + v.toFixed(2).replace('.', ',') : '✅ Regola consegna automatica spenta'); try{ renderCart(); }catch(e){} };
  $('bp388Free').onchange = function(){ var v = Number(String(this.value).replace(',', '.')); if(!(v >= 0 && v <= 200)){ say('bp388DefSt', 'err', '⚠️ Valore tra 0 e 200'); return; } setc('ops.localFreeFrom', v); say('bp388DefSt', 'ok', '✅ Consegna gratis da € ' + v.toFixed(2).replace('.', ',')); try{ renderCart(); }catch(e){} };
  $('bp388Print').onchange = function(){ setc('ops.printOnSave', !!this.checked); say('bp388DefSt', 'ok', this.checked ? '✅ Stampa al salvataggio accesa' : '✅ Stampa al salvataggio spenta'); fillDef(); };
  if($('bp388Qr')) $('bp388Qr').onchange = function(){ var ok = setc('ops.receiptQr', !!this.checked); say('bp388DefSt', ok ? 'ok' : 'err', ok ? (this.checked ? '✅ QR mappa acceso' : '✅ QR mappa spento') : '❌ Non salvato'); };
  if($('bp388RcStyle')) $('bp388RcStyle').onchange = function(){ var v = (this.value === 'legacy' || this.value === 'ibrido1' || this.value === 'ibrido2' || this.value === 'custom' || this.value === 'omar' || this.value === 'uno') ? this.value : 'compact'; var ok = setc('ops.receiptStyle', v); var nm = {legacy: 'classica', compact: 'compatta', ibrido1: 'Ibrido 1 (testo)', ibrido2: 'Ibrido 2 (penna)', custom: 'disegnata da me', omar: 'OMAR', uno: 'UNO'}[v]; say('bp388DefSt', ok ? 'ok' : 'err', ok ? '✅ Ricevuta predefinita: ' + nm + ' (subito attiva)' : '❌ Non salvato'); };
  $('bp388SyncNow').onclick = function(){
   var b = this; b.disabled = true; SYNC.state = 'idle'; paintSync();
   staffToken().then(function(t){
    if(!t){ SYNC = {state: 'auth', at: new Date(), err: ''}; paintSync(); b.disabled = false; return; }
    Promise.resolve(TC.push()).then(function(r){ if(r && r.ok && !(TC.syncPending && TC.syncPending())) SYNC = {state: 'ok', at: new Date(), err: ''}; else if(r && r.error) SYNC = {state: 'err', at: new Date(), err: r.error}; paintSync(); fillDef(); b.disabled = false; });
   });
  };
 }

 /* ---------- 3) card + schermata «Dizionario vocale» ---------- */
 var KINDS = [['tavolo', '🍽️ Tipo → Tavolo'], ['asporto', '🛍️ Tipo → Asporto'], ['consegna', '🛵 Tipo → Consegna'], ['pay', '💳 Pagamento'], ['product', '🍕 Prodotto del menu'], ['extra', '➕ Aggiunta / ingrediente'], ['note', '📝 Testo / nota']];
 var PAYV = [['Contanti', '💵 Contanti'], ['Carta', '💳 Carta / POS'], ['Satispay', '📱 Satispay (= Carta/POS)'], ['Altro', '📲 App delivery / già pagato']];
 function kindLabel(k){ for(var i = 0; i < KINDS.length; i++) if(KINDS[i][0] === k) return KINDS[i][1]; return k; }
 function custom(){ var l = cfg('voice.custom', []); return Array.isArray(l) ? l.slice() : []; }
 function saveCustom(list){
  var ok = false;
  try{ ok = TC.setList ? TC.setList('voice.custom', list) : false; }catch(e){ warn(e); }
  try{ if(window.bpVoiceDict) bpVoiceDict.rebuild(); }catch(e){ warn(e); }
  return ok;
 }
 function newId(){ return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
 function prodByVal(v){ var k = bpProdKey(v); return menu().filter(function(p){ return String(p.id) === String(v) || bpProdKey(p.name) === k; })[0] || null; }
 function shadowOf(key, target){ /* nome appreso che copre un prodotto vero */
  var k = bpProdKey(key), m = menu();
  for(var i = 0; i < m.length; i++){ if(bpProdKey(m[i].name) === k && String(m[i].id) !== String(target)) return m[i]; }
  return null;
 }
 function learned(){ try{ return typeof gemAliasEntries === 'function' ? gemAliasEntries() : []; }catch(e){ return []; } }
 function corrs(){ try{ return window.bpVoiceCorr ? bpVoiceCorr.list() : []; }catch(e){ return []; } }
 function dictCard(){
  var c = document.createElement('div'); c.className = 'bp-set-card'; c.id = 'bp388Voc'; c.style.borderTopColor = '#0e9384';
  c.innerHTML = '<div class="bp-set-head"><span class="bp-set-ico" style="background:#f0fdf9;color:#0e9384">📖</span><h3>Dizionario vocale · قاموس الكلمات</h3></div>'
   + '<p class="bp-set-desc">Le frasi che il programma capisce (tavolo, asporto, consegna, pagamento), le tue parole personalizzate e i nomi imparati. Le parole nuove valgono subito, anche per l\'AI.</p>'
   + '<div id="bp388VocSum" class="bp388-st"></div>'
   + '<button type="button" id="bp388VocOpen" style="min-height:44px;font-weight:900;width:100%">📖 Apri il dizionario · افتح القاموس</button>';
  return c;
 }
 function paintVocSum(){
  var e = $('bp388VocSum'); if(!e) return;
  var L = learned(), bad = L.filter(function(x){ return x.p.indexOf('ing:') !== 0 && x.p.indexOf('txt:') !== 0 && shadowOf(x.k, x.p); }).length;
  bpW.cn(e, 'bp388-st' + (bad ? ' err' : ''));
  bpW.txt(e, 'Personalizzate: ' + custom().length + ' · Nomi appresi: ' + L.length + ' · Correzioni: ' + corrs().length + (bad ? ' · ⚠️ ' + bad + ' nomi appresi coprono un prodotto vero' : ''));
 }
 var DX = {tab: 'base', edit: null};
 function ensureModal(){
  var ov = $('bp388Dict'); if(ov) return ov;
  ov = document.createElement('div'); ov.id = 'bp388Dict'; ov.className = 'hide';
  ov.innerHTML = '<div class="dx" role="dialog" aria-modal="true"><div class="dx-top"><h3>📖 Dizionario vocale · قاموس الكلمات</h3><button type="button" class="dx-x" data-x="1" aria-label="Chiudi">✕</button></div>'
   + '<div class="dx-tabs"><button type="button" data-t="base">Base</button><button type="button" data-t="custom">Personalizzate</button><button type="button" data-t="learned">Appresi</button><button type="button" data-t="test">Prova</button></div>'
   + '<div class="dx-body" id="bp388DictBody"></div><input type="file" id="bp388Imp" accept="application/json,.json" style="display:none"></div>';
  document.body.appendChild(ov);
  ov.addEventListener('click', function(e){
   if(e.target === ov || e.target.closest('[data-x]')){ ov.classList.add('hide'); paintVocSum(); return; }
   var t = e.target.closest('[data-t]'); if(t){ DX.tab = t.getAttribute('data-t'); DX.edit = null; drawDict(); return; }
   var a = e.target.closest('[data-a]'); if(a) act(a.getAttribute('data-a'), a.getAttribute('data-k'));
  });
  $('bp388Imp').onchange = function(){
   var f = this.files && this.files[0]; if(!f) return;
   var rd = new FileReader();
   rd.onload = function(){ importDict(String(rd.result || '')); $('bp388Imp').value = ''; };
   rd.readAsText(f);
  };
  return ov;
 }
 function openDict(tab){ var ov = ensureModal(); DX.tab = tab || DX.tab || 'base'; DX.edit = null; ov.classList.remove('hide'); drawDict(); }
 window.bpOpenVoiceDict = openDict;
 function drawBase(){
  var D = window.bpVoiceDict, h = '';
  if(!D){ return '<p>Dizionario non disponibile in questa versione.</p>'; }
  D.groups.forEach(function(g){
   h += '<div class="dx-grp"><h4>' + g.icon + ' ' + esc(g.title) + '</h4><ul>' + g.ex.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'
    + '<details><summary>Regole tecniche (regex)</summary>' + g.res.map(function(r){ return '<code>' + esc(String(r)) + '</code>'; }).join('') + '</details></div>';
  });
  var A = D.asr();
  h += '<div class="dx-grp"><h4>🎙️ Correzioni dell\'ascolto (' + A.length + ')</h4><p class="bp388-note">Parole che il microfono sente male e che il programma corregge da solo.</p>'
   + A.map(function(r){ return '<div class="dx-row"><div class="t">→ <b>' + esc(r.to) + '</b><small>' + esc(r.src) + '</small></div></div>'; }).join('') + '</div>';
  return h;
 }
 function valueField(kind, val){
  if(kind === 'pay') return '<select id="bp388FVal">' + opt(PAYV, val || 'Carta') + '</select>';
  if(kind === 'product'){
   var m = menu().slice().sort(function(a, b){ return String(a.category || '').localeCompare(String(b.category || '')) || String(a.name).localeCompare(String(b.name)); });
   var p = val ? prodByVal(val) : null;
   return '<select id="bp388FVal"><option value="">— scegli il prodotto —</option>' + m.map(function(x){ return '<option value="' + esc(x.name) + '"' + (p && String(p.id) === String(x.id) ? ' selected' : '') + '>' + esc(x.name) + (x.category ? ' · ' + esc(x.category) : '') + '</option>'; }).join('') + (val && !p ? '<option value="' + esc(val) + '" selected>⚠️ ' + esc(val) + ' (non nel menu)</option>' : '') + '</select>';
  }
  if(kind === 'extra'){
   var ings = []; try{ ings = (typeof ingUnique === 'function' ? ingUnique(getAllKnownIngredients()) : getAllKnownIngredients()) || []; }catch(e){}
   return '<input id="bp388FVal" list="bp388IngL" value="' + esc(val || '') + '" placeholder="es. gorgonzola"><datalist id="bp388IngL">' + ings.slice(0, 400).map(function(x){ return '<option value="' + esc(x) + '">'; }).join('') + '</datalist>';
  }
  if(kind === 'note') return '<input id="bp388FVal" value="' + esc(val || '') + '" placeholder="testo che entra al posto della parola">';
  return '<div class="bp388-note">Nessun valore: la parola cambia il tipo d\'ordine.</div>';
 }
 function drawCustom(){
  var L = custom(), e = DX.edit, h = '';
  var cur = e === 'new' ? {kind: 'product', phrase: '', value: '', note: ''} : (e ? L.filter(function(x){ return x.id === e; })[0] : null);
  if(cur){
   h += '<div class="dx-form"><label>Parola o pronuncia (più varianti separate da virgola) · الكلمة أو النطق<textarea id="bp388FPh" rows="2" dir="auto" placeholder="es. speck bri, spek brie, سبيك بري">' + esc(cur.phrase || '') + '</textarea></label>'
    + '<label>Cosa significa · معناها<select id="bp388FKind">' + opt(KINDS, cur.kind || 'product') + '</select></label>'
    + '<label>Valore<span id="bp388FValW">' + valueField(cur.kind || 'product', cur.value) + '</span></label>'
    + '<label>Nota (facoltativa)<input id="bp388FNote" value="' + esc(cur.note || '') + '"></label>'
    + '<div class="dx-bar"><button type="button" class="dx-btn pri" data-a="save" data-k="' + esc(cur.id || '') + '">💾 Salva</button><button type="button" class="dx-btn" data-a="cancel">Annulla</button></div><div id="bp388FSt" class="dx-st"></div></div>';
  }else{
   h += '<div class="dx-bar"><button type="button" class="dx-btn pri" data-a="new">+ Nuova parola · كلمة جديدة</button><button type="button" class="dx-btn" data-a="export">⬇ Esporta JSON</button><button type="button" class="dx-btn" data-a="import">⬆ Importa JSON</button></div>';
  }
  if(!L.length) h += '<p class="bp388-note">Nessuna parola personalizzata. Esempi: «spek bri» → prodotto Speck Brie · «lo mangiamo in sala» → Tavolo · «satispay» → Pagamento.</p>';
  h += L.map(function(x){
   var miss = x.kind === 'product' && !prodByVal(x.value);
   return '<div class="dx-row"><div class="t"><b dir="auto">' + esc(x.phrase) + '</b><small>' + esc(kindLabel(x.kind)) + (x.value ? ' → ' + esc(x.value) : '') + (x.note ? ' · ' + esc(x.note) : '') + (miss ? ' · <span class="dx-warn">⚠️ prodotto non nel menu</span>' : '') + '</small></div>'
    + '<button type="button" data-a="edit" data-k="' + esc(x.id) + '" aria-label="Modifica">✏️</button><button type="button" class="dx-btn del" data-a="del" data-k="' + esc(x.id) + '" aria-label="Elimina">🗑️</button></div>';
  }).join('');
  return h;
 }
 function drawLearned(){
  var L = learned(), C = corrs(), m = menu(), h = '';
  h += '<div class="dx-grp"><h4>🧠 Nomi appresi (' + L.length + ')</h4><p class="bp388-note">Imparati quando correggi un nome nella revisione dell\'ordine. Condivisi tra i dispositivi. Il nome di un prodotto vero del menu ora vince sempre; quelli segnati ⚠️ conviene cancellarli.</p>';
  h += L.map(function(x){
   var lab = (typeof gemAliasLabel === 'function' ? gemAliasLabel(x.p, m) : x.p) || '⚠️ prodotto non più nel menu', sh = (x.p.indexOf('ing:') !== 0 && x.p.indexOf('txt:') !== 0) ? shadowOf(x.k, x.p) : null;
   return '<div class="dx-row"><div class="t"><b>«' + esc(x.k) + '»</b> → ' + esc(lab) + (sh ? '<small class="dx-warn">⚠️ copre il prodotto «' + esc(sh.name) + '» (ignorato)</small>' : '') + '</div><button type="button" class="dx-btn del" data-a="ldel" data-k="' + esc(x.k) + '" aria-label="Elimina">🗑️</button></div>';
  }).join('') || '<p class="bp388-note">Nessuno.</p>';
  h += '</div><div class="dx-grp"><h4>🎙️ Correzioni imparate dal microfono (' + C.length + ')</h4><p class="bp388-note">Solo su questo dispositivo.</p>';
  h += C.map(function(x){ return '<div class="dx-row"><div class="t">«' + esc(x.from) + '» → <b>' + esc(x.to) + '</b><small>usata ' + (x.n || 1) + ' volte</small></div><button type="button" class="dx-btn del" data-a="cdel" data-k="' + esc(x.from) + '" aria-label="Elimina">🗑️</button></div>'; }).join('') || '<p class="bp388-note">Nessuna.</p>';
  return h + '</div>';
 }
 function drawTest(){
  return '<label class="bp388-row">Scrivi una frase come la diresti · اكتب جملة<input id="bp388Try" dir="auto" placeholder="es. una speck brie e due diavola, mangiamo qui, pago con carta"></label><div id="bp388TryOut" class="dx-res">…</div>';
 }
 function runTest(){
  var i = $('bp388Try'), o = $('bp388TryOut'); if(!i || !o) return;
  var t = i.value.trim(); if(!t){ o.textContent = '…'; return; }
  var r = {}, items = [];
  try{ r = bpVoiceDict.test(t); }catch(e){ warn(e); }
  try{ items = (arParseOrder(t) || []).map(function(x){ return (x.qty || 1) + '× ' + (x.p && x.p.name) + (x.size === 'Maxi' ? ' Maxi' : '') + ((x.add || []).length ? ' +' + x.add.join(' +') : '') + ((x.rem || []).length ? ' senza ' + x.rem.join(', ') : ''); }); }catch(e){ warn(e); }
  o.innerHTML = '<div>📝 Testo: <b dir="auto">' + esc(r.text || t) + '</b></div><div>🧭 Tipo: <b>' + esc(r.type ? r.type + (r.table ? ' ' + r.table : '') : '—') + '</b></div><div>💳 Pagamento: <b>' + esc(r.pay || '—') + '</b></div><div>🍕 Prodotti: <b>' + esc(items.join(' · ') || '—') + '</b></div>';
 }
 function drawDict(){
  var ov = ensureModal(), b = $('bp388DictBody');
  Array.prototype.forEach.call(ov.querySelectorAll('.dx-tabs [data-t]'), function(x){
   var t = x.getAttribute('data-t'); x.classList.toggle('on', t === DX.tab);
   if(t === 'custom') x.textContent = 'Personalizzate (' + custom().length + ')';
   if(t === 'learned') x.textContent = 'Appresi (' + (learned().length + corrs().length) + ')';
  });
  b.innerHTML = DX.tab === 'custom' ? drawCustom() : DX.tab === 'learned' ? drawLearned() : DX.tab === 'test' ? drawTest() : drawBase();
  if(DX.tab === 'custom' && $('bp388FKind')) $('bp388FKind').onchange = function(){ $('bp388FValW').innerHTML = valueField(this.value, ''); };
  if(DX.tab === 'test'){ var i = $('bp388Try'); i.oninput = runTest; i.focus(); }
 }
 function act(a, k){
  var L = custom();
  if(a === 'new'){ DX.edit = 'new'; drawDict(); return; }
  if(a === 'edit'){ DX.edit = k; drawDict(); return; }
  if(a === 'cancel'){ DX.edit = null; drawDict(); return; }
  if(a === 'del'){ var x = L.filter(function(e){ return e.id === k; })[0]; if(x && confirm('Eliminare «' + x.phrase + '»?')){ saveCustom(L.filter(function(e){ return e.id !== k; })); drawDict(); } return; }
  if(a === 'save'){
   var ph = $('bp388FPh').value.replace(/\s+/g, ' ').trim(), kind = $('bp388FKind').value, vEl = $('bp388FVal'), val = vEl ? String(vEl.value || '').trim() : '', note = $('bp388FNote').value.trim(), st = $('bp388FSt');
   if(ph.length < 2){ st.textContent = '⚠️ Scrivi almeno una parola'; return; }
   if(['pay', 'product', 'extra', 'note'].indexOf(kind) >= 0 && !val){ st.textContent = '⚠️ Scegli il valore'; return; }
   if(kind === 'product' && !prodByVal(val)){ st.textContent = '⚠️ Prodotto non trovato nel menu'; return; }
   if(['tavolo', 'asporto', 'consegna'].indexOf(kind) >= 0) val = '';
   var item = {id: (k && k !== 'new') ? k : newId(), phrase: ph, kind: kind, value: val, note: note}, done = false;
   L = L.map(function(e){ if(e.id === item.id){ done = true; return item; } return e; });
   if(!done) L.unshift(item);
   if(saveCustom(L)){ toast('✅ Parola salvata: «' + ph + '»'); DX.edit = null; drawDict(); }
   else st.textContent = '❌ Non salvato';
   return;
  }
  if(a === 'export'){
   var txt = JSON.stringify({schema: 'pos-voice', v: 1, custom: L}, null, 2), blob = new Blob([txt], {type: 'application/json'}), url = URL.createObjectURL(blob), el = document.createElement('a');
   el.href = url; el.download = 'dizionario-vocale-' + new Date().toISOString().slice(0, 10) + '.json'; document.body.appendChild(el); el.click(); el.remove(); setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
   return;
  }
  if(a === 'import'){ $('bp388Imp').click(); return; }
  if(a === 'ldel'){ if(confirm('Cancellare il nome appreso «' + k + '» su tutti i dispositivi?')){ try{ gemAliasDel(k); }catch(e){ warn(e); } setTimeout(drawDict, 50); } return; }
  if(a === 'cdel'){ try{ bpVoiceCorr.del(k); }catch(e){ warn(e); } drawDict(); return; }
 }
 function importDict(text){
  var o; try{ o = JSON.parse(text); }catch(e){ alert('File non valido'); return; }
  var arr = Array.isArray(o) ? o : (o && Array.isArray(o.custom) ? o.custom : (o && o.voice && Array.isArray(o.voice.custom) ? o.voice.custom : null));
  if(!arr){ alert('Nel file non ci sono parole (custom)'); return; }
  var L = custom(), keyOf = function(e){ return String(e.kind || '') + '|' + String(e.phrase || '').toLowerCase().trim(); }, idx = {}, n = 0;
  L.forEach(function(e, i){ idx[keyOf(e)] = i; });
  arr.forEach(function(e){
   if(!e || !e.phrase || !e.kind) return;
   var it = {id: e.id || newId(), phrase: String(e.phrase), kind: String(e.kind), value: String(e.value || ''), note: String(e.note || '')};
   if(idx[keyOf(it)] != null) L[idx[keyOf(it)]] = it; else L.push(it);
   n++;
  });
  saveCustom(L); toast('✅ Importate ' + n + ' parole'); drawDict();
 }

 /* ---------- montaggio nelle Impostazioni ---------- */
 function refreshCards(){ try{ fillDef(); }catch(e){ warn(e); } try{ paintVocSum(); }catch(e){} paintSync(); }
 function mount(){
  var grid = document.querySelector('#settingsTab .bp-set-grid'); if(!grid) return;
  var made = false;
  if(!$('bp388Def')){ var c = defCard(), first = grid.firstElementChild; if(first) grid.insertBefore(c, first); else grid.appendChild(c); fillDef(); bindDef(); made = true; }
  if(!$('bp388Voc')){ var d = dictCard(), ref = $('bp388Def'); if(ref && ref.nextSibling) grid.insertBefore(d, ref.nextSibling); else grid.appendChild(d); $('bp388VocOpen').onclick = function(){ openDict('base'); }; made = true; }
  if(made) refreshCards(); else { paintSync(); paintVocSum(); }
 }
 setInterval(mount, 1500); setTimeout(mount, 300);
 window.addEventListener('tpl:change', function(){ setTimeout(refreshCards, 0); });

 /* ---------- 4) stampa al salvataggio (ordini nuovi) ---------- */
 var spAt = 0;
 document.addEventListener('click', function(e){ if(e.target && e.target.closest && e.target.closest('#savePrintOrderBtn')) spAt = Date.now(); }, true); /* «Salva + Stampa» stampa già lui */
 if(typeof bpAddSaveLayer === 'function') bpAddSaveLayer(5, async function(next){
  var wasEdit = false; try{ wasEdit = typeof editingOrderId !== 'undefined' && !!editingOrderId; }catch(e){}
  var id = await next();
  try{
   if(!id || wasEdit || String(id).indexOf('OFF-') === 0) return id;
   if(cfg('ops.printOnSave', false) !== true || Date.now() - spAt < 5000) return id;
   var ap = false; try{ ap = localStorage.getItem('bp_auto_print') === '1'; }catch(e){}
   if(ap) return id; /* 🖨️ Auto acceso: stampa già il controllo dei nuovi ordini */
   if(window.DeviceRole && DeviceRole.get && DeviceRole.get() === 'view') return id;
   setTimeout(async function(){
    try{
     var ord = (typeof orders !== 'undefined' && orders) ? orders.find(function(x){ return String(x.id) === String(id); }) : null;
     if(!ord && typeof sb !== 'undefined' && sb){ var rr = await sb.from('orders').select('*').eq('id', id).maybeSingle(); ord = rr && rr.data; }
     if(ord){ await showDetails(ord, true); setTimeout(function(){ printReceiptWindow('80mm'); }, 250); }
    }catch(e){ warn(e); }
   }, 300);
  }catch(e){ warn(e); }
  return id;
 });
 else console.error('[bp] bpAddSaveLayer mancante: stampa al salvataggio non attiva');
})();}catch(e){ console.error('[bp] b38.8 impostazioni', e); }
