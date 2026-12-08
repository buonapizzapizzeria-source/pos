
(function(){
 // --- Stage 1 & 2: Performance & Shortcuts ---
 document.addEventListener("keydown", function(e){
 if((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s"){
 e.preventDefault();
 var saveBtn = document.getElementById("saveOrder");
 if(saveBtn && !saveBtn.disabled){ saveBtn.click(); }
 }
 if((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f"){
 e.preventDefault();
 var phoneInput = document.getElementById("phone") || document.querySelector("input[type='tel']");
 if(phoneInput){ phoneInput.focus(); phoneInput.select(); }
 }
 if(e.key === "Escape"){
 if(typeof window.cancelEditOrderMode === "function"){ window.cancelEditOrderMode(); }
 }
 });

 // Touch performance boost
 const style = document.createElement("style");
 style.textContent = "button, select, input { touch-action: manipulation !important; }";
 document.head.appendChild(style);

 // --- Stage 3: Smart Validation ---
 window.addEventListener("load", function(){
 if(typeof window.bpAddSaveLayer === "function"){
 window.bpAddSaveLayer(90, async function(next){
 try {
 var phoneInput = document.getElementById("phone");
 var nameInput = document.getElementById("customer") || document.getElementById("customer_name");
 var typeInput = document.getElementById("type");
 var isRitiro = (!!typeInput && typeInput.value === "Asporto") || !!window.__bpSalaPay; /* cassa rapida sala: il numero basta */
 var phoneVal = phoneInput ? phoneInput.value.trim() : "";
 var nameVal = nameInput ? nameInput.value.trim() : "";
 
 /* Ritiro (Asporto): salva subito come cliente anonimo, senza conferma */
 if(!isRitiro && phoneVal === "" && nameVal === ""){
 if(!confirm("⚠️ تنبيه: لم يتم إدخال بيانات العميل (الاسم أو الهاتف). هل تريد حفظ الطلب كعميل مجهول؟")){
 return;
 }
 }
 } catch(e){ console.error("Validation Error:", e); }
 return next();
 });
 } else console.error("[bp] bpAddSaveLayer mancante: validazione cliente non attiva");
 });
 
 console.log("[POS Pro] All Optimizations (Stages 1-3) Active.");
})();
