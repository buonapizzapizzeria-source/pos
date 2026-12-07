
// Force uppercase & highlight SENZA / COMPLETO / COMPLETA on thermal print
(function(){
 function walk(root){
 if(!root) return;
 var nodes = root.querySelectorAll('.rc-ing-row.senza .rc-ing-txt, .rc-mod-line.senza');
 nodes.forEach(function(n){
 if(n.dataset.hi) return;
 n.dataset.hi='1';
 n.style.textTransform='uppercase';
 n.style.fontWeight='950';
 n.style.background='#fff';
 n.style.color='#000';
 n.style.border='1px solid #000';
 n.style.padding='1px 4px';
 n.style.borderRadius='3px';
 });
 var comps = root.querySelectorAll('.kr-completo, .rc-completo');
 comps.forEach(function(el){
 var t = (el.textContent||'').toUpperCase();
 if(/COMPLETO|COMPLETA/.test(t) && !el.dataset.cmp){
 el.dataset.cmp='1';
 el.style.textTransform='uppercase';
 el.style.background='#fff';
 el.style.color='#000';
 el.style.border='2px solid #000';
 el.style.padding='1px 4px';
 el.style.borderRadius='3px';
 el.style.fontWeight='950';
 }
 });
 }
 document.addEventListener('DOMContentLoaded', function(){ walk(document); });
 document.addEventListener('afterprint', function(){ walk(document); });
})();

/* ===== CENTRALIZED SETTINGS SYSTEM ===== */
var BP_SETTINGS_KEY = 'bp_settings_v1';
var DEFAULT_SETTINGS = {
 ui: { darkMode: false, fontSize: 'medium', accentColor: '#b42318', ingredientsMode: 'clean', compactMode: false, language: 'ar', receiptFont: 'Roboto Mono', receiptFontSize: 'medium', showUrgencyBanner: true },
 print: { printerType: 'rawbt', autoOpenDrawer: false, printKitchen: true, cutAfterOrder: true, thermalWidth: 80, echoCustomer: true },
 alerts: { orderSound: true, soundVolume: 0.8, pushNotifications: true, voiceLang: 'it-IT', alertOnOverdue: true },
 pos: { taxRate: 0, defaultServiceCharge: 0, currencySymbol: '€', autoConfirmOrders: false, showKitchenDisplay: true },
 advanced: { allowBulkDelete: true, requirePin: false, dataRetentionDays: 365 }
};
function loadSettings(){try{var s=localStorage.getItem(BP_SETTINGS_KEY);return s?JSON.parse(s):JSON.parse(JSON.stringify(DEFAULT_SETTINGS));}catch(e){return JSON.parse(JSON.stringify(DEFAULT_SETTINGS));}}
function saveSettings(s){try{localStorage.setItem(BP_SETTINGS_KEY,JSON.stringify(s));applySettings(s);}catch(e){}}
function setSetting(p,v){var s=loadSettings();var parts=p.split('.');if(parts.length===2){s[parts[0]][parts[1]]=v;}saveSettings(s);renderSettingsSection('settingsTabContent',s);}
function toggleSetting(p){var s=loadSettings();var parts=p.split('.');if(parts.length===2){s[parts[0]][parts[1]]=!s[parts[0]][parts[1]];saveSettings(s);renderSettingsSection('settingsTabContent',s);}}
function changeAppLanguage(lang){setSetting('ui.language',lang);if(window.BPAR&&typeof window.BPAR.set==='function'){window.BPAR.set(lang==='ar');}}
function applySettings(s){
 document.documentElement.style.setProperty('--accent-color',s.ui.accentColor||'#b42318');
 var fs={'small':'14px','medium':'16px','large':'18px'};
 if(s.ui.fontSize) document.body.style.fontSize=fs[s.ui.fontSize]||'16px';
 if(s.ui.darkMode) document.body.classList.add('dark-mode'); else document.body.classList.remove('dark-mode');

 /* Thermal Receipt Font Customization CSS Variables */
 var rFont = s.ui.receiptFont || 'Roboto Mono';
 var rSize = s.ui.receiptFontSize || 'medium';
 var rSizeVal = rSize === 'small' ? '12px' : (rSize === 'large' ? '16px' : '14px');

 var rcStyleEl = document.getElementById('bpDynamicReceiptStyle');
 if(!rcStyleEl){
   rcStyleEl = document.createElement('style');
   rcStyleEl.id = 'bpDynamicReceiptStyle';
   document.head.appendChild(rcStyleEl);
 }
 rcStyleEl.textContent = '@media print { .receipt-card, #receiptContainer { font-family: "' + rFont + '", monospace !important; font-size: ' + rSizeVal + ' !important; } }';
}

/* ===== Translation Manager ===== */
function renderTranslationSection(){
 var container=document.getElementById('translationsSection');if(!container)return;
 var extra={};try{extra=JSON.parse(localStorage.getItem('bp_ar_extra')||'{}');}catch(e){}
 var h='';
 h+='<div style="margin-bottom:12px"><strong style="font-size:13px;color:#344054">＋ Aggiungi Traduzione</strong></div>';
 h+='<div style="display:grid;grid-template-columns:1fr 1fr auto;gap:6px;margin-bottom:12px">';
 h+='<input id="trItInput" placeholder="Italiano (es. ordine)" style="padding:8px;border:1px solid #d0d5dd;border-radius:8px;font-size:13px">';
 h+='<input id="trArInput" placeholder="العربي (مصري)" style="padding:8px;border:1px solid #d0d5dd;border-radius:8px;font-size:13px;direction:rtl;text-align:right">';
 h+='<button class="green btn-sm" onclick="addManualTranslation()" style="white-space:nowrap">💾 Salva</button>';
 h+='</div>';
 h+='<div style="margin-bottom:8px;display:flex;justify-content:space-between;align-items:center">';
 h+='<strong style="font-size:13px;color:#344054">📋 Traduzioni Salvate ('+Object.keys(extra).length+')</strong>';
 h+='<button class="secondary btn-sm" onclick="clearAllTranslations()" style="font-size:11px">🗑️ Cancella Tutto</button>';
 h+='</div>';
 h+='<div style="max-height:300px;overflow-y:auto;border:1px solid #eaecf0;border-radius:10px">';
 var keys=Object.keys(extra).sort();
 if(keys.length===0){h+='<div style="padding:16px;text-align:center;color:#98a2b3;font-size:13px">Nessuna traduzione personalizzata.<br>Inserisci Italiano e Arabo (Egiziano) qui sopra, poi premi Salva.</div>';}
 else{keys.forEach(function(k){h+='<div style="display:grid;grid-template-columns:1fr 1fr auto;gap:6px;padding:6px 8px;border-bottom:1px solid #f0f0f0;align-items:center">';h+='<span style="font-size:12px;color:#101828;font-weight:700">'+extra[k]+'</span>';h+='<span style="font-size:12px;color:#667085" dir="ltr">'+k+'</span>';h+='<button onclick="deleteTranslation(\''+k.replace(/'/g,"\\'")+'\')" style="background:#fee2e2;color:#dc2626;border:none;border-radius:6px;padding:4px 8px;font-size:11px;cursor:pointer">✕</button>';h+='</div>';});}
 h+='</div>';
 h+='<div style="margin-top:10px;padding:8px;background:#f0fdf4;border-radius:8px;font-size:11px;color:#166534">💡 <strong>Nota:</strong> I nomi dei prodotti e ingredienti del menu restano in Italiano.</div>';
 container.innerHTML=h;
}
function addManualTranslation(){
 var it=document.getElementById('trItInput'),ar=document.getElementById('trArInput');
 if(!it||!ar)return;
 var italian=it.value.trim(),egyptian=ar.value.trim();
 if(!italian||!egyptian){alert("Inserisci sia l'italiano che l'arabo (egiziano)!");return;}
 try{
 var extra=JSON.parse(localStorage.getItem('bp_ar_extra')||'{}');
 extra[italian.toLowerCase()]=egyptian;
 localStorage.setItem('bp_ar_extra',JSON.stringify(extra));
 it.value='';ar.value='';
 renderTranslationSection();
 if(window.BPAR&&window.BPAR.add){var m={};m[italian]=egyptian;window.BPAR.add(m);}
 }catch(e){alert('Errore nel salvataggio: '+e.message);}
}
function deleteTranslation(key){
 try{var extra=JSON.parse(localStorage.getItem('bp_ar_extra')||'{}');delete extra[key.toLowerCase()];localStorage.setItem('bp_ar_extra',JSON.stringify(extra));renderTranslationSection();}catch(e){}
}
function clearAllTranslations(){
 if(confirm('Sei sicuro di voler cancellare tutte le traduzioni?')){localStorage.removeItem('bp_ar_extra');renderTranslationSection();}
}

/* ===== Cash Drawer ===== */
function toggleCashDrawer(){
 var drawer=localStorage.getItem("bp_cashdrawer")||"off";
 if(drawer=="off"){
 localStorage.setItem("bp_cashdrawer","on");
 var btn=document.getElementById("setCashDrawerBtn");
 if(btn){btn.textContent="💰 OFF";btn.style.background="#b42318";btn.style.color="#fff";}
 if(window.doc&&window.doc.openCashDrawer)window.doc.openCashDrawer();
 alert("。。");
 }else{
 localStorage.setItem("bp_cashdrawer","off");
 var btn=document.getElementById("setCashDrawerBtn");
 if(btn){btn.textContent="💰 ON";btn.style.background="";btn.style.color="";}
 alert("。");
 }
}

/* ===== Init on DOM Ready ===== */
document.addEventListener('DOMContentLoaded', function(){
 renderTranslationSection();
});

