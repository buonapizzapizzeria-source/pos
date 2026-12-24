/* ===== v19 END ===== */

/* ---------- SEZIONE 3: blocco 2 ---------- */
try{
(function(){
 var now=new Date(), y=now.getFullYear(), m=now.getMonth(), sel=toLocalDateStr(now), counts={}, ready=false;
 var bar=document.createElement('div'); bar.className='panel'; bar.id='storBar';
 bar.innerHTML='<div class="topline"><button type="button" class="secondary btn-sm" id="stPrev">◀</button><strong id="stTitle"></strong><button type="button" class="secondary btn-sm" id="stNext">▶</button></div><div class="sg" id="stGrid"></div>';
 document.querySelector('#allTab .topline').after(bar);
 var sbox=document.createElement('div'); sbox.id='storSearch'; sbox.className='panel';
 sbox.innerHTML='<div style="display:flex;gap:8px;align-items:center"><input id="storQ" type="search" enterkeyhint="search" autocomplete="off" placeholder="🔎 Cerca nome, telefono, indirizzo o n° ordine" style="flex:1;min-width:0;min-height:48px;font-size:16px;padding:0 14px;border:2px solid #d0d5dd;border-radius:14px"><button type="button" id="storQX" class="secondary btn-sm" style="min-height:48px;display:none">✕</button></div><div id="storQMsg" class="muted" style="margin-top:6px"></div>';
 document.querySelector('#allTab .topline').after(sbox);
 var tot=document.createElement('div'); tot.id='storTotal'; bar.after(tot);
var payF='all', dayList=[];
 var pfBar=document.createElement('div'); pfBar.id='storPayFilter';
 pfBar.style.cssText='display:flex;gap:8px;flex-wrap:wrap;margin:8px 0';
 tot.after(pfBar);
 function payKind(o){ var pm=String(o.payment_method||'').toLowerCase(); return pm.indexOf('da pagare')>=0?'due':(pm.indexOf('contanti')>=0?'cash':(pm.indexOf('carta')>=0?'card':'other')); }
 function drawPayF(){
 var c={all:dayList.length,cash:0,card:0,other:0,due:0};
 dayList.forEach(function(o){ var k=payKind(o); if(c[k]!=null) c[k]++; });
 window.__storRaw={all:dayList,pay:c}; emit();
 var defs=[['all','Tutti'],['cash','💵 Contanti'],['card','💳 Carta'],['other','📲 App Delivery'],['due','🕓 Da pagare']];
 pfBar.innerHTML=defs.map(function(d){
 var on=payF===d[0];
 return '<button type=\"button\" data-pf=\"'+d[0]+'\" class=\"'+(on?'':'secondary ')+'btn-sm\" style=\"min-height:42px;padding:8px 16px;border-radius:99px;font-weight:800'+(on?';background:#b42318;color:#fff;border-color:#b42318':'')+'\">'+d[1]+' <small>('+c[d[0]]+')</small></button>';
 }).join('');
 }
 function showList(){
 var l=payF==='all'?dayList:dayList.filter(function(o){ return payF==='ann'?normStatus(o.status)==='Annullato':payF==='rec'?!!(window.bpStor&&bpStor.rec&&bpStor.rec[o.id]):payKind(o)===payF; });
 window.__stor=1; _rol('allOrders',l,false);
 }
 pfBar.onclick=function(e){ var b=e.target.closest('[data-pf]'); if(!b) return; payF=b.getAttribute('data-pf'); drawPayF(); showList(); };

 var _rol=bpOrderListCore, dSeq=0;
 function emit(){ if(window.bpStor&&bpStor.on) setTimeout(bpStor.on,0); } /* b38.464: la nuova testata dello Storico (410) si aggiorna da qui */

 function draw(){
 var first=(new Date(y,m,1).getDay()+6)%7, days=new Date(y,m+1,0).getDate();
 el('stTitle').textContent=new Date(y,m,1).toLocaleDateString('it-IT',{month:'long',year:'numeric'});
 var h=(window.bpL?bpL(['Lu','Ma','Me','Gi','Ve','Sa','Do'],['ن','ث','ر','خ','ج','س','ح']):['Lu','Ma','Me','Gi','Ve','Sa','Do']).map(function(d){return '<div class="sh" data-noar="1">'+d+'</div>';}).join('');
 for(var i=0;i<first;i++) h+='<div></div>';
 for(var d=1;d<=days;d++){
 var k=y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0'), c=counts[k]||0;
 h+='<button type="button" class="sd'+(c?' has':'')+(k===sel?' sel':'')+'" data-d="'+k+'">'+d+(c?'<b>'+c+'</b>':'')+'</button>';
 }
 el('stGrid').innerHTML=h; emit();
 }
 async function loadMonth(){
 var r=await bpOrdersInRange('id,created_at,is_scheduled,scheduled_at','id,created_at',new Date(y,m,1),new Date(y,m+1,1),{limit:3000});
 counts={}; (r.data||[]).forEach(function(o){var k=toLocalDateStr(bpEffTs(o));counts[k]=(counts[k]||0)+1;});
 draw();
 }
 async function loadDay(k){
 var my=++dSeq; sel=k; draw();
 var s=new Date(k+'T00:00:00'), e=new Date(s); e.setDate(e.getDate()+1);
 var r=await bpOrdersInRange('*','*',s,e,{limit:1000});
 if(my!==dSeq) return; /* tocchi veloci sulle frecce: vale solo l'ultimo giorno */
 var list=r.data||[], ids=list.map(function(o){return o.id;});
 if(ids.length){
 var ri=await sb.from('order_items').select('*').in('order_id',ids);
 (ri.data||[]).forEach(function(i){
 if(!itemsByOrder.has(i.order_id)) itemsByOrder.set(i.order_id,[]);
 var a=itemsByOrder.get(i.order_id); if(!a.some(function(x){return x.id===i.id;})) a.push(i);
 });
 }
 if(my!==dSeq) return;
 var valid=list.filter(function(o){return normStatus(o.status)!=='Annullato';});
 var pay={cash:[0,0],card:[0,0],other:[0,0],due:[0,0],bn:[0,0]};
 valid.forEach(function(o){
 var pm=String(o.payment_method||'').toLowerCase(), b=pm.indexOf('da pagare')>=0?'due':(pm.indexOf('contanti')>=0?'cash':(pm.indexOf('carta')>=0?'card':'other'));
 pay[b][0]+=bpNet(o); pay[b][1]+=1; var bn=bpBn(o); if(bn){ pay.bn[0]+=bn.tot; pay.bn[1]+=1; }
 });
 function pl(ic,nm,a){ return ic+' '+nm+': <b>'+euro(a[0])+'</b> <small>('+a[1]+')</small>'; }
 tot.innerHTML='📅 '+new Date(k+'T12:00:00').toLocaleDateString('it-IT',{weekday:'long',day:'2-digit',month:'long'})+'<br>🧾 Totale ordini: <span style="font-size:1.4em">'+list.length+'</span> · ❌ annullati: '+(list.length-valid.length)+'<br>'+pl('💵','Contanti',pay.cash)+' · '+pl('💳','Carta',pay.card)+(pay.bn[1]?' · '+pl('🎫','Buoni pasto',pay.bn):'')+(pay.other[1]?' · '+pl('📲','App Delivery',pay.other):'')+(pay.due[1]?' · '+pl('🕓','Da pagare',pay.due):'');
 window.__storDayCount=list.length;
 dayList=list; drawPayF(); showList();
 }
 var qIn=el('storQ'), qX=el('storQX'), qMsg=el('storQMsg'), qOn=false, qSeq=0, qTm=null;
 function qVis(on){ [bar,tot,pfBar].forEach(function(n){ n.style.display=on?'none':''; }); }
 async function runSearch(){
  var raw=(qIn.value||'').trim(), my=++qSeq;
  qX.style.display=raw?'':'none';
  if(raw.length<2){ if(qOn){ qOn=false; window.__storTok=null; qVis(false); qMsg.textContent=''; loadDay(sel); } emit(); return; }
  qOn=true; qVis(true); qMsg.textContent='🔎 '+bpL('Cerco…','بدوّر…'); emit();
  /* b38.464: ogni parola conta, in qualsiasi ordine: nome, telefono, via, n° ordine, prodotto, nota, giorno, importo («rossi diavola», «ieri morandi», «25,00») */
  var P=bpStorParse(raw), all=[];
  try{
   for(var w=0;w<P.words.length;w++){
    var t=P.words[w], f=[], dg=t.replace(/\D/g,''), lk=t.replace(/[^\x20-\x7e]/g,'_');
    if(/^[\d+\-.]+$/.test(t)){ if(dg.length>=3) f.push('phone.ilike.*'+dg+'*'); if(dg.length>=1&&dg.length<=7) f.push('id.eq.'+parseInt(dg,10)); f.push('address.ilike.*'+lk+'*'); }
    else { f.push('customer_name.ilike.*'+lk+'*','address.ilike.*'+lk+'*','notes.ilike.*'+lk+'*');
     if(t.length>=3){ var ip=await sb.from('order_items').select('order_id').ilike('product_name','%'+lk+'%').order('id',{ascending:false}).limit(400);
      if(my!==qSeq) return; var seen={}, idl=(ip.data||[]).map(function(x){return x.order_id;}).filter(function(x){ if(!x||seen[x]) return false; seen[x]=1; return true; }); if(idl.length) f.push('id.in.('+idl.join(',')+')'); } }
    all.push(f.join(','));
   }
   var qy=sb.from('orders').select('*'); all.forEach(function(x){ qy=qy.or(x); });
   if(P.total!=null) qy=qy.eq('total',P.total);
   if(P.from) qy=qy.gte('created_at',P.from.toISOString()).lt('created_at',P.to.toISOString());
   if(P.rec){ var rk=Object.keys((window.bpStor&&await bpStor.recs())||{}); qy=qy.in('id',rk.length?rk:[0]); }
   var r=await qy.order('created_at',{ascending:false}).limit(100);
   if(my!==qSeq) return;
   if(r.error){ qMsg.textContent='⚠️ Errore ricerca: '+(r.error.message||''); return; }
   var list=r.data||[], ids=list.map(function(o){return o.id;});
   if(ids.length){
    var ri=await sb.from('order_items').select('*').in('order_id',ids);
    if(my!==qSeq) return;
    (ri.data||[]).forEach(function(i){
     if(!itemsByOrder.has(i.order_id)) itemsByOrder.set(i.order_id,[]);
     var a=itemsByOrder.get(i.order_id); if(!a.some(function(x){return x.id===i.id;})) a.push(i);
    });
   }
   window.__storTok=P.words;
   qMsg.textContent=list.length?('🔎 '+list.length+(list.length>=100?'+':'')+' '+(list.length===1?bpL('risultato','نتيجة'):bpL('risultati','نتيجة'))+' · '+(P.day||bpL('tutte le date','كل التواريخ'))):'🔎 '+bpL('Nessun risultato','مفيش نتايج');
   window.__storRaw={all:list,pay:null}; window.__storDayCount=list.length; window.__stor=1; _rol('allOrders',list,false); emit();
  }catch(e){ bpWarn(e); if(my===qSeq) qMsg.textContent='⚠️ '+bpL('Errore ricerca','البحث ما اشتغلش: شوف النت'); }
 }
 function bpStorParse(raw){
  var o={words:[],from:null,to:null,day:'',total:null,rec:false}, d0=new Date(); d0.setHours(0,0,0,0);
  function day(d){ o.from=d; o.to=new Date(d); o.to.setDate(o.to.getDate()+1); o.day=d.toLocaleDateString('it-IT',{day:'2-digit',month:'2-digit',year:'numeric'}); }
  function back(n){ var d=new Date(d0); d.setDate(d.getDate()-n); day(d); }
  var s=raw.replace(/[٠-٩]/g,function(c){ return String(c.charCodeAt(0)-1632); });
  if(/^[\d\s+\-.]+$/.test(s)&&s.replace(/\D/g,'').length>7) s=s.replace(/\D/g,'').replace(/^(00)?39(?=\d{9,10}$)/,'');
  s.replace(/[()*%"'\\#€]/g,' ').split(/\s+/).forEach(function(t){
   var m; if(!t) return;
   if(/^(oggi|النهارد[هة]|اليوم)$/i.test(t)) back(0);
   else if(/^(ieri|امبارح|إمبارح|أمس)$/i.test(t)) back(1);
   else if(/^(reclam[io]|شكوى|شكاوى|شكاوي)$/i.test(t)) o.rec=true;
   else if((m=/^(\d{1,2})[\/](\d{1,2})(?:[\/](\d{2,4}))?$/.exec(t))){ var yy=m[3]?Number(m[3].length===2?'20'+m[3]:m[3]):d0.getFullYear(), d=new Date(yy,m[2]-1,Number(m[1])); if(!m[3]&&d>d0) d.setFullYear(yy-1); if(!isNaN(d)) day(d); }
   else if((m=/^(\d+),(\d{1,2})$/.exec(t))) o.total=Number(m[1]+'.'+m[2]);
   else { t=t.replace(/,/g,'').toLowerCase(); if(t&&(t.length>1||/\d/.test(t))&&o.words.length<5) o.words.push(t); }
  });
  return o;
 }
 qIn.addEventListener('input',function(){ qX.style.display=qIn.value?'':'none'; clearTimeout(qTm); qTm=setTimeout(runSearch,350); });
 qIn.addEventListener('keydown',function(e){ if(e.key==='Enter'){ e.preventDefault(); clearTimeout(qTm); runSearch(); } });
 qX.onclick=function(){ qIn.value=''; runSearch(); qIn.focus(); };
 /* b38.40: dopo la ricarica la scheda che si guardava resta nello stesso punto */
 window.__storReload=function(){
  if(el('allTab').classList.contains('hidden')) return;
  var box=el('allOrders'), want=window.__storKeep, keep=[]; window.__storKeep=null;
  var cards=box.getElementsByClassName('order');
  for(var i=0;i<cards.length&&keep.length<4;i++){ var r=cards[i].getBoundingClientRect(); if(r.height&&r.bottom>80&&r.top<innerHeight){ var k=bpOrderKey(cards[i]); keep[String(k)===String(want)?'unshift':'push']({k:k,top:r.top}); } }
  if(keep.length&&window.bpStillPause) window.bpStillPause(2500);
  var stop=false, no=function(){ stop=true; };
  ['touchstart','wheel'].forEach(function(n){ document.addEventListener(n,no,{passive:true,capture:true,once:true}); });
  function put(){
   for(var j=0;j<keep.length;j++){
    for(var i=0;i<cards.length;i++){ if(String(bpOrderKey(cards[i]))===String(keep[j].k)){ var r=cards[i].getBoundingClientRect(); if(r.height){ if(Math.abs(r.top-keep[j].top)>1) window.scrollBy({top:r.top-keep[j].top,behavior:'instant'}); return; } } }
   }
  }
  return Promise.resolve(qOn?runSearch():loadDay(sel)).then(function(){
   /* le schede fuori schermo prendono l'altezza vera dopo qualche fotogramma: si ricontrolla per 0,9 s, finche' non si tocca */
   var end=Date.now()+900;
   (function again(){ if(stop) return; put(); if(Date.now()<end) requestAnimationFrame(again); })();
  });
 };
 /* b38.464: comandi per la nuova testata (410-bpstorico.js) */
 window.bpStor=Object.assign(window.bpStor||{},{sel:function(){return sel;},pay:function(){return payF;},searching:function(){return qOn;},go:function(k){ if(qOn){ qIn.value=''; qOn=false; window.__storTok=null; qSeq++; qX.style.display='none'; qMsg.textContent=''; qVis(false); } var d=new Date(k+'T12:00:00'); if(d.getFullYear()!==y||d.getMonth()!==m){ y=d.getFullYear(); m=d.getMonth(); loadMonth(); } return loadDay(k); },setPay:function(k){ payF=k; drawPayF(); showList(); },find:function(v){ qIn.value=v; clearTimeout(qTm); return runSearch(); },counts:function(){return counts;}});
 el('stPrev').onclick=function(){m--;if(m<0){m=11;y--;}loadMonth();};
 el('stNext').onclick=function(){m++;if(m>11){m=0;y++;}loadMonth();};
 el('stGrid').onclick=function(e){var b=e.target.closest('[data-d]'); if(b) loadDay(b.getAttribute('data-d'));};

 if(typeof bpAddTabLayer === 'function') bpAddTabLayer(10, function(t, next){ next(t); if(t==='all'){ loadMonth(); if(qOn) runSearch(); else loadDay(sel); } });
 else console.error('[bp] bpAddTabLayer mancante: Storico (tab all) non attivo');
})();
}catch(e){ console.error("[bp] sezione non caricata: blocco 2", e); }

/* ---------- SEZIONE 4: 1. شريط الأصناف السريعة بضغطة واحدة (Quick Tap Top 12) ---------- */
try{
(function(){
 if(window.__bpV22) return; window.__bpV22 = true;
 var CFG = ["quickTap","saveAndPrint","quickNotes","kitchenRadar","oneTapStatus","whatsappTools","autoCartAndKeys"];
 function has(k){ return CFG.indexOf(k) >= 0; }

 /* 1. شريط الأصناف السريعة بضغطة واحدة (Quick Tap Top 12) */
 if(has("quickTap")){
 var bar = document.createElement("div");
 bar.id = "bp22QuickBar";
 bar.className = "bp22-quick-bar";
 var target = el("pkProductBtn") || document.querySelector(".dropdown-pos-box");
 if(target && target.parentNode){
 target.parentNode.insertBefore(bar, target);
 }
 window.renderBp22QuickBar = function(){
 var menu = getActiveMenu();
 if(!menu.length || !bar) return;
 var freq = {};
 try{
 itemsByOrder.forEach(function(arr){
 (arr||[]).forEach(function(it){
 var b = splitPMR(it.product_name).baseName.toLowerCase();
 freq[b] = (freq[b] || 0) + Number(it.quantity || 1);
 });
 });
 }catch(e){ bpWarn(e); }
 var defaults = ["margherita","diavola","panino kebab","piadina kebab","patatine","coca","acqua","capricciosa","americana","prosciutto","salsiccia","marinara"];
 var sorted = menu.slice().sort(function(a,b){
 var fa = freq[a.name.toLowerCase()] || 0;
 var fb = freq[b.name.toLowerCase()] || 0;
 if(fb !== fa) return fb - fa;
 var ia = defaults.findIndex(function(d){ return a.name.toLowerCase().indexOf(d) >= 0; });
 var ib = defaults.findIndex(function(d){ return b.name.toLowerCase().indexOf(d) >= 0; });
 if(ia >= 0 && ib < 0) return -1;
 if(ib >= 0 && ia < 0) return 1;
 return 0;
 }).slice(0, 12);

 bar.innerHTML = sorted.map(function(p){
 return '<button type="button" class="bp22-qbtn" data-qid="' + esc(p.id) + '" title="Aggiungi al carrello">' +
 prodIcon(p) + ' <span>' + esc(p.name) + '</span> <b>+' + euro(p.price_normal) + '</b></button>';
 }).join("");
 };
 bar.onclick = function(e){
 var b = e.target.closest("[data-qid]");
 if(!b) return;
 var id = b.getAttribute("data-qid");
 var p = getActiveMenu().find(function(x){ return String(x.id) === String(id); });
 if(p){
 addQuick(p, "Normale");
 var accC = el("bpAccCart"); if(accC) accC.open = true;
 }
 };
 bpEvery(function(){
 if(bar && !bar.children.length && getActiveMenu().length) window.renderBp22QuickBar();
 }, 1000);
 }

 /* 2. زر حفظ + طباعة فورية 80mm */
 if(has("saveAndPrint")){
 var saveBtn = el("saveOrder");
 if(saveBtn && !el("savePrintOrderBtn")){
 var spBtn = document.createElement("button");
 spBtn.type = "button";
 spBtn.id = "savePrintOrderBtn";
 spBtn.innerHTML = "💾🖨️ Salva + Stampa Subito (80mm)";
 saveBtn.parentNode.insertBefore(spBtn, saveBtn.nextSibling);
 spBtn.onclick = async function(){
 if(!cart.size){ setMsg("orderMsg","Aggiungi almeno un prodotto.","error"); return; }
 spBtn.disabled = true;
 var wasEditId = editingOrderId;
 var savedId = await doSaveOrder();
 spBtn.disabled = false;
 if(savedId){
 var ord = orders.find(function(x){ return x.id === savedId; }); if(!ord){ var rr = await sb.from('orders').select('*').eq('id', savedId).maybeSingle(); ord = rr.data; }
 if(ord){
 await showDetails(ord, true);
 setTimeout(function(){ printReceiptWindow("80mm"); }, 250);
 }
 }
 };
 }
 }

 /* 3. أزرار الملاحظات السريعة 1-Click */
 if(has("quickNotes")){
 var notesEl = el("notes");
 if(notesEl && !el("bp22NoteChips")){
 var QUICK_NOTES = [
 "🔪 Tagliata",
 "🔥 Ben cotta",
 "📞 Chiama fuori",
 "🔕 Citofono guasto",
 "💳 Portare POS",
 "🚪 Piano terra"
 ];
 var wrap = document.createElement("div");
 wrap.id = "bp22NoteChips";
 wrap.className = "bp22-note-chips";
 wrap.innerHTML = QUICK_NOTES.map(function(n){
 return '<button type="button" class="bp22-nchip" data-nt="' + esc(n) + '">' + esc(n) + '</button>';
 }).join("");
 notesEl.parentNode.insertBefore(wrap, notesEl);
 wrap.onclick = function(e){
 var btn = e.target.closest("[data-nt]");
 if(!btn) return;
 var txt = btn.getAttribute("data-nt");
 var cur = notesEl.value.trim();
 if(cur.indexOf(txt) >= 0){
 notesEl.value = cur.replace(txt, "").replace(/\s*·\s*·\s*/g, " · ").replace(/^\s*·\s*|\s*·\s*$/g, "").trim();
 btn.classList.remove("on");
 } else {
 notesEl.value = cur ? (cur + " · " + txt) : txt;
 btn.classList.add("on");
 }
 notesEl.dispatchEvent(new Event("input", {bubbles: true}));
 };
 }
 }

 /* 4. رادار وعدّاد الفرن والمطبخ الحي + 5. القفز السريع للحالة + 6. واتساب للعميل والسائق */
 if(has("kitchenRadar")){
 var ordTab = el("ordersTab");
 var stFilters = el("statusFilters");
 if(ordTab && stFilters && !el("bp22KitchenBar")){
 var kBar = document.createElement("div");
 kBar.id = "bp22KitchenBar";
 kBar.className = "bp22-kitchen-bar hidden";
 stFilters.parentNode.insertBefore(kBar, stFilters);
 }
 }

 if(has("whatsappTools") || has("oneTapStatus")){
 var rBox = el("routeBuilderBox");
 if(rBox){
 var btnBar = rBox.querySelector(".route-header > div:last-child");
 if(btnBar){
 if(has("whatsappTools") && !el("bp22WaRouteBtn")){
 var waR = document.createElement("button");
 waR.type = "button";
 waR.id = "bp22WaRouteBtn";
 waR.className = "bp22-wa-btn btn-sm";
 waR.innerHTML = "📲 WhatsApp Giro Rider";
 waR.onclick = function(){
 if(!selectedRouteOrderIds.length) return;
 var lines = ["🛵 *GIRO CONSEGNE " + bpBrandUp() + (typeof window.bpGiriName === "function" ? window.bpGiriName() : "") + "*"];
 selectedRouteOrderIds.forEach(function(id, idx){
 var o = orders.find(function(x){ return x.id === id; });
 if(!o) return;
 var p = splitTimeAndNotes(o.notes);
 var mapUrl = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(bpNavDest(o).q);
 lines.push(
 "\n*" + (idx+1) + ") #" + o.id + " - " + (o.customer_name||"Cliente") + " (⏰ " + p.time + ")*" +
 "\n📍 " + (o.address||"") +
 (o.phone ? "\n📞 " + o.phone : "") +
 "\n💰 *" + euro(o.total) + "* (" + bpPayTx(o) + ")" +
 (p.cashInfo ? " · " + p.cashInfo : "") +
 (p.cleanNotes ? "\n📝 " + p.cleanNotes : "") +
 (function(){ try{ var g = bpGoSummary(itemsByOrder.get(o.id) || []); var pay = bpGiroPay(o).replace(/<[^>]+>/g, ''); return (g.length ? "\n🛍️ " + g.join(' + ') : "") + (pay ? "\n" + pay : ""); }catch(e){ return ""; } })() +
 "\n🗺️ " + mapUrl
 );
 });
 window.open("https://wa.me/?text=" + encodeURIComponent(lines.join("\n")), "_blank");
 };
 btnBar.appendChild(waR);
 }
 if(has("oneTapStatus") && !el("bp22CompleteRouteBtn")){
 var cmpR = document.createElement("button");
 cmpR.type = "button";
 cmpR.id = "bp22CompleteRouteBtn";
 cmpR.className = "secondary btn-sm";
 cmpR.innerHTML = "🏁 Completa Giro";
 cmpR.onclick = async function(){
 if(!selectedRouteOrderIds.length) return;
 if(!confirm("Segnare tutte le consegne del giro come Completate?")) return;
 await sb.from("orders").update({status:"Completato"}).in("id", selectedRouteOrderIds);
 selectedRouteOrderIds = [];
 await loadOrders();
 };
 btnBar.appendChild(cmpR);
 }
 }
 }
 }

 __renderOrdersHooks.push(function(){
 try{
 /* تحديث رادار المطبخ */
 if(has("kitchenRadar")){
 var kb = el("bp22KitchenBar");
 var activeOrds = orders.filter(function(o){
 var s = normStatus(o.status);
 return (s === "Nuovo" || s === "In preparazione") && getOrderUrgencyMeta(o).type !== 'future';
 });
 if(kb){
 if(!activeOrds.length){
 kb.classList.add("hidden");
 } else {
 var counts = {pizza:0, panino:0, piadina:0, fritti:0, bibite:0, pn:0, pf:0, kn:0, kf:0, cz:0}, idsBy = {};
 var menuFritti = 0;
 var byItem = {};
 function kcat(nm, isMaxi){
 if(/met[àa]\s*met[àa]|½/.test(nm)) return isMaxi ? "pf" : "pn";
 if(/piadin/.test(nm)) return "piadina";
 if(/calzon/.test(nm)) return "cz";
 if(/pizz[^|]*kebab|kebab[^|]*pizz/.test(nm)) return isMaxi ? "kf" : "kn";
 if(/panin|kebab|kebap|burger|durum|falafel/.test(nm)) return "panino";
 return isMaxi ? "pf" : "pn";
 }
 function kadd(c, q, id){ counts[c] = (counts[c] || 0) + q; (idsBy[c] = idsBy[c] || {})[id] = 1; }
 activeOrds.forEach(function(o){
 var items = itemsByOrder.get(o.id) || [];
 items.forEach(function(i){
 if(bpIsSvc(i.product_name)) return;
 var q = Number(i.quantity || 1);
 var base = splitProductAndMods(i.product_name).baseName;
 var nm = (base + " " + (i.size||"")).toLowerCase();
 var mu = 0; try{ mu = bpMenuUnits(i); }catch(e){}
 var fd = bpItemFD(i);
 var kP = ""; try{ var prd = allMenu.find(function(x){ return String(x.name).toLowerCase() === base.toLowerCase(); }); if(prd) kP = getProductKind(prd); }catch(e){}
 if(mu > 0){
 counts.fritti += fd.f; counts.bibite += fd.d; menuFritti += mu; /* ogni menu = 1 patatine + 1 bibita */
 var nm2 = nm.replace(/^men[uù]\s+/, "");
 kadd(kcat(nm2, i.size === "Maxi"), q, o.id);
 }
 else if(fd.d > 0) counts.bibite += fd.d;
 else if(fd.f > 0) counts.fritti += fd.f;
 else kadd(kcat(nm, i.size === "Maxi"), q, o.id);
 var k = base + (i.size === "Maxi" ? " (Maxi)" : "");
 byItem[k] = (byItem[k] || 0) + q;
 });
 });
 var topItems = Object.keys(byItem).sort(function(a,b){ return byItem[b] - byItem[a]; }).map(function(k){
 return "<div>• <b>" + byItem[k] + "×</b> " + esc(k) + "</div>";
 }).join("") + (counts.fritti ? "<div>• <b>" + counts.fritti + "×</b> 🍟 FRITTI TOTALI" + (menuFritti ? " (di cui " + menuFritti + " dai menu)" : "") + "</div>" : "");
 kb.classList.remove("hidden");
 function kpill(ic, lb, key){ return counts[key] ? '<span class="bp22-k-pill" data-ids="' + Object.keys(idsBy[key] || {}).join(",") + '">' + ic + ' ' + lb + ': ' + counts[key] + '</span>' : ''; }
 kb.innerHTML =
 '<div class="bp22-k-top">' +
 '<strong><img class="bp-chef" alt="" src="'+BP_IMG.chef+'"> Radar Forno & Cucina (' + activeOrds.length + ' ordini da preparare)</strong>' +
 '<div class="bp22-k-badges">' +
 kpill("🍕", "Pizze Normali", "pn") + kpill("🍕", "Pizze Famiglia", "pf") +
 kpill("🥙", "Pizza Kebab Normale", "kn") + kpill("🥙", "Pizza Kebab Famiglia", "kf") +
 kpill("🥟", "Calzoni", "cz") + kpill("🥪", "Panini", "panino") + kpill("🫓", "Piadine", "piadina") +
 (counts.fritti ? '<span class="bp22-k-pill">🍟 Fritti: ' + counts.fritti + '</span>' : '') +
 (counts.bibite ? '<span class="bp22-k-pill">🥤 Bevande: ' + counts.bibite + '</span>' : '') +
 '</div>' +
 '</div>' +
 (topItems ? '<div class="bp22-k-details">' + topItems + '</div>' : '');
 }
 }
 }

 /* إضافة زر القفز السريع للحالة وزر واتساب في كروت الطلبات */
 var NEXT_MAP = {
 "Nuovo": {st: "In preparazione", lbl: "⏩ Inizia Preparazione 👨‍🍳"},
 "In preparazione": {st: "Pronto", lbl: "⏩ Segna PRONTO ✅"},
 "Pronto": {st: "In consegna", lbl: "⏩ Invia in Consegna 🛵"},
 "In consegna": {st: "Completato", lbl: "⏩ Segna COMPLETATO 🏁"}
 };
 document.querySelectorAll("#openOrders .order").forEach(function(card){
 var h3 = card.querySelector("h3");
 if(!h3) return;
 var m = /#(\d+)/.exec(h3.textContent);
 if(!m) return;
 var ordId = Number(m[1]);
 var ord = orders.find(function(x){ return x.id === ordId; });
 if(!ord) return;
 var rightBox = card.querySelector(".order-right");
 if(!rightBox) return;

 if(has("oneTapStatus") && !card.querySelector(".bp22-next-btn")){
 var curSt = normStatus(ord.status);
 var nxt = NEXT_MAP[curSt];
 if(nxt){
 var nBtn = document.createElement("button");
 nBtn.type = "button";
 nBtn.className = "bp22-next-btn btn-sm"; nBtn.setAttribute("data-next", nxt.st);
 nBtn.textContent = nxt.lbl;
 nBtn.onclick = function(){ updateOrderStatus(ord.id, nxt.st); };
 rightBox.insertBefore(nBtn, rightBox.firstChild);
 }
 }

 if(has("whatsappTools") && ord.phone && !card.querySelector(".bp22-wa-cust")){
 var waBtn = document.createElement("button");
 waBtn.type = "button";
 waBtn.className = "bp22-wa-btn btn-sm bp22-wa-cust";
 waBtn.innerHTML = "💬 WhatsApp Cliente";
 waBtn.onclick = function(){
 var cleanPh = String(ord.phone).replace(/\D+/g, "");
 if(cleanPh.length === 10 && cleanPh.charAt(0) === "3") cleanPh = "39" + cleanPh;
 var p = splitTimeAndNotes(ord.notes);
 var msg = "Ciao " + (ord.customer_name || "") + "! 🍕\nIl tuo ordine *#" + ord.id + "* da *"+bpBrandName()+"* (Totale *" + euro(ord.total) + "*, orario *" + p.time + "*) è attualmente: *" + normStatus(ord.status) + "*. Grazie!";
 window.open("https://wa.me/" + cleanPh + "?text=" + encodeURIComponent(msg), "_blank");
 };
 rightBox.appendChild(waBtn);
 }
 });
 }catch(e){ console.error("bp22 renderOrders", e); }
 });

 /* 7. فتح السلة تلقائياً + اختصارات لوحة المفاتيح */
 if(has("autoCartAndKeys")){
 
 bpCartAfter(function(){
 
 if(cart.size > 0){
 var accC = el("bpAccCart");
 if(accC && !accC.open) accC.open = true;
 }
 });
 var accP = el("bpAccProd");
 if(accP) accP.open = true;

 document.addEventListener("keydown", function(e){
 if(e.key === "F9"){
 e.preventDefault();
 if(cart.size > 0) doSaveOrder();
 } else if(e.key === "F2"){
 e.preventDefault();
 openProductPicker();
 }
 });
 }
})();
}catch(e){ console.error("[bp] sezione non caricata: 1. شريط الأصناف السريعة بضغطة واحدة (Quick Tap Top 12)", e); }

/* ---------- SEZIONE 5: حساب تكلفة الإضافات تلقائياً بنفس منطق الكاشير اليدوي ---------- */
try{
(function initBpV23UltraPro(){
 if(window.__bpV23) return;
 window.__bpV23 = true;

 /* =========================================================================
 1. إصلاح تسعير الإضافات التلقائي في الطلبات الصوتية والذكاء الاصطناعي
 ========================================================================= */
 var _origAddVoiceItem = window.addVoiceItemToCart;
 if(typeof _origAddVoiceItem === 'function'){
 window.addVoiceItemToCart = function(p, size, price, qty, removedArr, addedArr){
 var __known = []; try{ __known = getAllKnownIngredients(); }catch(_e){}
 var __canon = function(x){ x = String(x).trim(); var n = ingNorm(x), k = __known.filter(function(q){ return ingNorm(q) === n; })[0]; return k || x.toLowerCase(); };
 var cleanRem = [...new Set((removedArr||[]).map(__canon).filter(function(x){return x.length>=2;}))];
 var cleanAdd = [...new Set((addedArr||[]).map(__canon).filter(function(x){return x.length>=2;}))];

 // حساب تكلفة الإضافات تلقائياً بنفس منطق الكاشير اليدوي
 var calcExtra = 0;
 if(typeof ingPrice === 'function'){
 cleanAdd.forEach(function(ing){ calcExtra += Number(ingPrice(ing) || 0); });
 }
 calcExtra = Math.round(calcExtra * 100) / 100;
 var finalUnitPrice = Number(price || 0) + calcExtra;

 var modSig = [...cleanRem, ...cleanAdd, calcExtra > 0 ? ('ext' + calcExtra) : ''].filter(Boolean).join('_') || 'base';
 var key = p.id + '-' + size + '-' + modSig;
 var it = cart.get(key);
 if(it){
 it.qty += qty;
 } else {
 cart.set(key, {
 menu_id: p.id,
 name: p.name,
 category: p.category || '',
 baseDesc: p.description || '',
 size: size,
 basePrice: Number(price || 0),
 extraPrice: calcExtra,
 price: finalUnitPrice,
 qty: qty,
 removedIngs: cleanRem,
 addedIngs: cleanAdd,
 itemNote: ''
 });
 }
 renderCart();
 };
 }

 /* =========================================================================
 2. تحسين دالة فصل اسم المنتج عن الإضافات (حماية الأسماء التي بها أقواس)
 ========================================================================= */
 window.splitProductAndMods = function(rawName){
 var str = window.bpCleanNotes ? window.bpCleanNotes(rawName).trim() : String(rawName || '').trim();
 // يلتقط القوس الأخير فقط إذا كان يحتوي على Senza أو + أو فاصلة تعديلات
 var match = str.match(/^(.*)\s*\(((?:senza\s+|\+\s*).+)\)$/i);
 if(!match){
 // fallback إذا كان المنتج غير موجود بنفس الاسم الكامل في المنيو
 var inMenu = bpMenuByName().has(str.toLowerCase());
 if(inMenu) return {baseName: str, mods: []};
 var fallbackMatch = str.match(/^(.*?)\s*\(([^()]+)\)$/);
 if(!fallbackMatch) return {baseName: str, mods: []};
 return {
 baseName: fallbackMatch[1].trim(),
 mods: bpModsOnce(fallbackMatch[2].split(',').map(function(x){return x.trim();}).filter(Boolean))
 };
 }
 return {
 baseName: match[1].trim(),
 mods: bpModsOnce(match[2].split(',').map(function(x){return x.trim();}).filter(Boolean))
 };
 };

 /* =========================================================================
 3. ربط نافذة اختيار الوقت (Time Picker) بضغط الفرن والطلبات الحالية
 ========================================================================= */
 function getSlotLoadStats(){
 var stats = {}; // { "20:00": {orders: 2, items: 7} }
 var openList = (orders || []).filter(function(o){
 return !['Completato','Annullato'].includes(normStatus(o.status));
 });
 openList.forEach(function(o){
 var t = splitTimeAndNotes(o.notes).time;
 if(!/^\d{2}:\d{2}$/.test(t)) return;
 if(!stats[t]) stats[t] = {orders: 0, items: 0};
 stats[t].orders += 1;
 var items = itemsByOrder.get(o.id) || [];
 items.forEach(function(i){
 if(!bpIsSvc(i.product_name)){
 stats[t].items += Number(i.quantity || 1);
 }
 });
 });
 return stats;
 }

 var _origOpenTimePicker = window.openTimePicker;
 if(typeof _origOpenTimePicker === 'function'){
 window.openTimePicker = function(){
 _origOpenTimePicker();
 function decorateTimeTiles(){
 var body = el('pkBody');
 if(!body) return;
 var loadMap = getSlotLoadStats();
 body.querySelectorAll('.pk-tile.tm[data-t]').forEach(function(tile){
 var t = tile.getAttribute('data-t');
 var oldBadge = tile.querySelector('.bp23-slot-load');
 if(oldBadge) oldBadge.remove();
 var info = loadMap[t];
 var b = document.createElement('span');
 if(info && info.items > 0){
 var cls = info.items >= 12 ? 'full' : (info.items >= 6 ? 'busy' : '');
 b.className = 'bp23-slot-load ' + cls;
 b.textContent = '🍕 ' + info.items + ' pz (' + info.orders + ' ord)';
 } else {
 b.className = 'bp23-slot-load';
 b.style.opacity = '0.65';
 b.textContent = '✓ Libero';
 }
 tile.appendChild(b);
 });
 }
 decorateTimeTiles();
 var top = el('pkTop');
 if(top && !top.__bp23Hooked){
 top.__bp23Hooked = true;
 top.addEventListener('click', function(){ setTimeout(decorateTimeTiles, 30); });
 }
 };
 }

 /* =========================================================================
 4. ملخص عهدة السائق (Rider Wallet) داخل جولة التوصيل (Giro Consegne)
 ========================================================================= */
 var _origRenderRoute = window.renderRouteBuilder;
 if(typeof _origRenderRoute === 'function'){
 window.renderRouteBuilder = function(){
 _origRenderRoute();
 var rBox = el('routeBuilderBox');
 var stopsList = el('routeStopsList');
 if(!rBox || !stopsList || rBox.classList.contains('hidden')) return;

 var walletEl = el('bp23RiderWallet');
 if(!walletEl){
 walletEl = document.createElement('div');
 walletEl.id = 'bp23RiderWallet';
 walletEl.className = 'bp23-rider-wallet';
 rBox.insertBefore(walletEl, stopsList);
 }

 var cashTotal = 0, cardTotal = 0, cardCount = 0, restoTotal = 0;
 selectedRouteOrderIds.forEach(function(id){
 var o = orders.find(function(x){ return x.id === id; });
 if(!o) return;
 var tot = bpNet(o);
 var pay = String(o.payment_method || 'Contanti').toLowerCase(); if(BP_PAID_RE.test(String(o.notes || ''))) return; /* già pagato: niente da incassare né POS */
 if(pay.includes('contanti')){
 cashTotal += tot;
 var pNotes = splitTimeAndNotes(o.notes);
 if(pNotes.cashInfo){
 var m = pNotes.cashInfo.match(/Resto:\s*[^\d]*(\d+(?:[.,]\d+)?)/i);
 if(m) restoTotal += Number(m[1].replace(',','.'));
 }
 } else if(pay.includes('da pagare')){ /* credito: nulla da incassare ora */ } else if(pay.includes('altro')){ /* App Delivery: nulla da incassare dal cliente */ } else {
 cardTotal += tot;
 cardCount += 1;
 }
 });

 walletEl.innerHTML =
 '<div class="bp23-rw-box"><small>💵 Contanti da Incassare</small><strong style="color:var(--green)">' + euro(cashTotal) + '</strong></div>' +
 '<div class="bp23-rw-box"><small>🪙 Resto da Portare</small><strong style="color:var(--orange)">' + euro(restoTotal) + '</strong></div>' +
 '<div class="bp23-rw-box"><small>💳 Ordini POS / Carta</small><strong style="color:var(--blue)">' + (cardCount ? (cardCount + ' ord (' + euro(cardTotal) + ') ⚠️ POS') : 'Nessuno (0 €)') + '</strong></div>';
 };
 }

 /* =========================================================================
 5. فلترة الطلبات بالضغط على أصناف رادار المطبخ + زر طباعة المطبخ فقط
 ========================================================================= */
 var activeKitchenFilter = null;

 document.addEventListener('click', function(e){
 var kBar = el('bp22KitchenBar');
 if(!kBar || !kBar.contains(e.target)) return;
 var itemEl = e.target.closest('.bp22-k-details > div, .bp22-k-pill');
 if(!itemEl) return;

 var rawTxt = itemEl.getAttribute('data-ids') !== null ? 'ids:' + itemEl.getAttribute('data-ids') : itemEl.textContent.replace(/^[•\s\d×🍕🥙🫓🍟🥤]+/, '').split(':')[0].replace('(Maxi)','').trim().toLowerCase();
 if(activeKitchenFilter === rawTxt){
 activeKitchenFilter = null;
 } else {
 activeKitchenFilter = rawTxt;
 }

 kBar.querySelectorAll('.bp23-k-active').forEach(function(x){ x.classList.remove('bp23-k-active'); });
 if(activeKitchenFilter) itemEl.classList.add('bp23-k-active');

 document.querySelectorAll('#openOrders .order').forEach(function(card){
 if(!activeKitchenFilter){
 card.style.display = '';
 return;
 }
 if(activeKitchenFilter.indexOf('ids:') === 0){
 var hm = /#(\d+)/.exec((card.querySelector('h3') || card).textContent);
 card.style.display = (hm && activeKitchenFilter.slice(4).split(',').indexOf(hm[1]) >= 0) ? '' : 'none';
 return;
 }
 var txt = card.textContent.toLowerCase();
 card.style.display = txt.includes(activeKitchenFilter) ? '' : 'none';
 });
 });

 // إضافة زر "طباعة للمطبخ فقط (خط كبير)" في نافذة الفاتورة
 var detailsActions = document.querySelector('#detailsModal .actions');
 if(detailsActions && !el('bp23KitchenPrintBtn')){
 var kpBtn = document.createElement('button');
 kpBtn.type = 'button';
 kpBtn.id = 'bp23KitchenPrintBtn';
 kpBtn.className = 'orange';
 kpBtn.innerHTML = '<img class="bp-chef" alt="" src="'+BP_IMG.chef+'"> Comanda Cucina (XL)';
 kpBtn.onclick = function(){
 document.body.classList.add('bp23-kitchen-print');
 printReceiptWindow('80mm');
 setTimeout(function(){ document.body.classList.remove('bp23-kitchen-print'); }, 1200);
 };
 detailsActions.insertBefore(kpBtn, detailsActions.firstChild);
 }

 /* =========================================================================
 6. مؤشر حالة الاتصال اللحظي (Online / Offline) في الشريط العلوي
 ========================================================================= */
 var brand = document.querySelector('header .brand');
 if(brand && !el('bp23ConnBadge')){
 var badge = document.createElement('span');
 badge.id = 'bp23ConnBadge';
 badge.className = 'bp23-conn-pill';
 badge.innerHTML = '<span class="bp23-dot"></span><span id="bp23ConnTxt">Online</span>';
 brand.appendChild(badge);

 function updateConnStatus(){
 var online = navigator.onLine;
 badge.classList.toggle('offline', !online);
 el('bp23ConnTxt').textContent = online ? 'Online' : 'Offline';
 }
 window.addEventListener('online', updateConnStatus);
 window.addEventListener('offline', updateConnStatus);
 updateConnStatus();
 }
})();
}catch(e){ console.error("[bp] sezione non caricata: حساب تكلفة الإضافات تلقائياً بنفس منطق الكاشير اليدوي", e); }

/* ---------- SEZIONE 11: v25-pin: staff PIN login (Supabase Auth), session is remembered ---------- */
try{
/* v25-pin: staff PIN login (Supabase Auth), session is remembered */
(function(){
 if(window.__bp25pin) return; window.__bp25pin = true;
 var btn = document.querySelector('#loginScreen button.green'); if(!btn) return;
 var su = document.querySelector('button[onclick*="doSignUp"]'); if(su) su.classList.add('hidden');
 var box = document.createElement('div'); box.className = 'field'; box.style.margin = '0 0 10px';
 box.innerHTML = '<label>🔐 PIN staff</label><input id="staffPin" type="password" inputmode="numeric" autocomplete="off" placeholder="PIN staff">';
 btn.parentNode.insertBefore(box, btn);
 if(typeof bpAddDirectEnterLayer !== 'function') console.error('[bp] bpAddDirectEnterLayer mancante: accesso con PIN non attivo');
 else bpAddDirectEnterLayer(10, async function(next){
 doSaveConfig(); if(!connect()) return;
 try{
 var cur = await sb.auth.getSession();
 if(cur.data && cur.data.session){ showApp(cur.data.session.user); return; }
 }catch(e){ bpWarn(e); }
 var pin = (el('staffPin').value || '').trim();
 var email = (el('email').value || localStorage.getItem('bp_staff_email') || '').trim();
 if(!pin){
 if(localStorage.getItem('bp_require_pin') === '1'){ setMsg('loginMsg', 'Inserisci il PIN staff.', 'error'); return; }
 setMsg('loginMsg', 'Inserisci il PIN staff per entrare.', 'error'); return;
 }
 if(!email){ setMsg('loginMsg', "Imposta l'email staff in ⚙️ Accesso con Account / Configurazione Server.", 'error'); return; }
 setMsg('loginMsg', '⏳ Verifica PIN...', '');
 var r = await sb.auth.signInWithPassword({email: email, password: pin});
 if(r.error){ setMsg('loginMsg', '❌ PIN errato: ' + r.error.message, 'error'); return; }
 localStorage.setItem('bp_staff_email', email); localStorage.setItem('bp_require_pin', '1');
 el('staffPin').value = '';
 showApp(r.data.user);
 });
})();
}catch(e){ console.error("[bp] sezione non caricata: v25-pin: staff PIN login (Supabase Auth), session is remembered", e); }

/* ---------- SEZIONE 12: v25-gemini: Gemini calls go through the secure Edge Function when enabled ---------- */
try{
/* v25-gemini: Gemini calls go through the secure Edge Function when enabled */
(function(){
 if(window.__bp25gem) return; window.__bp25gem = true;
 var of = window.fetch.bind(window);
 window.fetch = async function(url, opts){
 var u = String(url);
 if(localStorage.getItem('bp_gemini_proxy') === '1' && u.indexOf('generativelanguage.googleapis.com') >= 0){
 if(/\/models\?key=/.test(u)) return new Response(JSON.stringify({models: []}), {status: 200, headers: {'Content-Type': 'application/json'}});
 var m = /models\/([^:\/?]+):generateContent/.exec(u);
 var tok = '';
 try{ var s = await sb.auth.getSession(); tok = (s.data && s.data.session) ? s.data.session.access_token : ''; }catch(e){ bpWarn(e); }
 if(!tok) return new Response(JSON.stringify({error:{message:'Login richiesto'}}),{status:401,headers:{'Content-Type':'application/json'}});
 var anon = (el('sbKey').value || '').trim();
 var base = (el('sbUrl').value || '').trim().replace(/\/$/, '');
 var body = {}; try{ body = JSON.parse((opts && opts.body) || '{}'); }catch(e){ bpWarn(e); }
 return of(base + '/functions/v1/gemini-proxy', {method: 'POST',
 headers: {'Content-Type': 'application/json', 'apikey': anon, 'Authorization': 'Bearer ' + tok},
 body: JSON.stringify({model: m ? m[1] : ((typeof GEM_FALLBACK_MODELS !== 'undefined' && GEM_FALLBACK_MODELS[0]) || 'gemini-flash-latest'), body: body})});
 }
 return of(url, opts);
 };
 // verifica che la Edge Function «gemini-proxy» esista e risponda (risponde {ok:true} al ping, senza chiamare Gemini)
 async function probeProxy(){
 try{
 var tok = '';
 try{ var ss = await sb.auth.getSession(); tok = (ss.data && ss.data.session) ? ss.data.session.access_token : ''; }catch(e){ bpWarn(e); }
 var anon = (el('sbKey').value || '').trim();
 var base = (el('sbUrl').value || '').trim().replace(/\/$/, '');
 var r = await of(base + '/functions/v1/gemini-proxy', {method: 'POST',
 headers: {'Content-Type': 'application/json', 'apikey': anon, 'Authorization': 'Bearer ' + tok},
 body: JSON.stringify({ping: true})});
 if(!r.ok) return false;
 var j = await r.json();
 return !!(j && j.ok);
 }catch(e){ return false; }
 }
 function applyProxyState(on){
 localStorage.setItem('bp_gemini_proxy', on ? '1' : '0');
 if(on){ localStorage.setItem('bp_gemini_key', 'proxy'); if(el('geminiApiKey')) el('geminiApiKey').value = 'proxy'; }
 else { localStorage.removeItem('bp_gemini_key'); if(el('geminiApiKey')) el('geminiApiKey').value = ''; }
 var chk = el('bpGemProxyChk'); if(chk) chk.checked = on;
 var warn = el('bpGemWarn'); if(warn) warn.classList.toggle('hidden', on);
 }
 var kb = el('aiKeyBox');
 if(kb && !el('bpGemProxyChk')){
 var lab = document.createElement('label');
 lab.style.cssText = 'display:flex;align-items:center;gap:8px;width:100%;margin-top:6px';
 lab.innerHTML = '<input type="checkbox" id="bpGemProxyChk" style="width:22px;height:22px"> <span>🔒 Usa proxy sicuro (Edge Function «gemini-proxy»): la chiave non resta nel browser</span>';
 kb.appendChild(lab);
 var warn = document.createElement('div');
 warn.id = 'bpGemWarn'; warn.className = 'muted' + (localStorage.getItem('bp_gemini_proxy') === '1' ? ' hidden' : '');
 warn.style.cssText = 'width:100%;margin-top:4px;color:#b42318;font-weight:700';
 warn.textContent = '⚠️ Senza il proxy la chiave Gemini resta salvata in chiaro in questo browser (visibile a estensioni e script) e può essere copiata da chiunque usi questo dispositivo. Attiva il proxy sicuro (vedi gemini_proxy_setup.md).';
 kb.appendChild(warn);
 var chk = lab.querySelector('input');
 chk.checked = localStorage.getItem('bp_gemini_proxy') === '1';
 chk.onchange = async function(){
 if(chk.checked){
 chk.disabled = true;
 var ok = await probeProxy();
 chk.disabled = false;
 if(!ok){ chk.checked = false; alert('Il proxy «gemini-proxy» non risponde: la funzione non è stata ancora pubblicata su Supabase.\nL\'AI continua a usare la chiave salvata.'); return; }
 applyProxyState(true);
 } else {
 applyProxyState(false);
 }
 };
 }
 // dopo il login: se non hai mai scelto e il proxy funziona, lo attiva da solo e cancella la chiave dal browser
 var __gemProbed = false;
 window.bpAutoEnableGeminiProxy = async function(){
 if(__gemProbed) return; __gemProbed = true;
 if(localStorage.getItem('bp_gemini_proxy') !== null) return; // scelta gia' fatta (anche "no"): rispettala
 try{ localStorage.setItem('bp_gemini_proxy', '0'); }catch(e){} return; /* v126: niente attivazione automatica del proxy: ogni dispositivo usa la PROPRIA chiave Gemini (quota separata) */
 if(await probeProxy()){ applyProxyState(true); console.info('[bp] proxy Gemini attivato automaticamente'); }
 };
})();
}catch(e){ console.error("[bp] sezione non caricata: v25-gemini: Gemini calls go through the secure Edge Function when enabled", e); }

/* ---------- SEZIONE 13: v25-resume: refresh on wake/online + live realtime badge ---------- */
try{
/* v25-resume: refresh on wake/online + live realtime badge */
(function(){
 if(window.__bp25res) return; window.__bp25res = true;
 var last = 0;
 function refresh(){
 var n = Date.now(); if(n - last < 4000) return; last = n;
 try{ if(sb && !el('app').classList.contains('hidden')){ loadOrders(); } }catch(e){ bpWarn(e); }
 }
 var lastAuto = 0;
 function autoRefresh(){ if(!(window.bpIsPeak && window.bpIsPeak())) return; var n = Date.now(); if(n - lastAuto < 60000) return; lastAuto = n; refresh(); }
 document.addEventListener('visibilitychange', function(){ if(!document.hidden) autoRefresh(); });
 window.addEventListener('online', function(){ last = 0; refresh(); });
 window.addEventListener('focus', autoRefresh);
 bpTimerFor('s13_badge')(function(){
 var b = el('bp23ConnBadge'), t = el('bp23ConnTxt'); if(!b || !t) return;
 var st = window.__bpRtStatus, on = navigator.onLine, live = on && st === 'SUBSCRIBED';
 var label = !on ? 'Offline' : (st === 'SUBSCRIBED' ? 'Live' : (st ? 'Riconnessione…' : 'Online'));
 b.classList.toggle('offline', !on || (!!st && st !== 'SUBSCRIBED'));
 if(t.textContent !== label) t.textContent = label;
 if(live && window.__bpWasDown){ window.__bpWasDown = false; refresh(); }
 if(!live && st) window.__bpWasDown = true;
 }, 2000);
})();
}catch(e){ console.error("[bp] sezione non caricata: v25-resume: refresh on wake/online + live realtime badge", e); }

/* ---------- SEZIONE 14: v25-customers: shared customer book from the database (optional table) ---------- */
try{
/* v25-customers: shared customer book from the database (optional table) */
(function(){
 if(window.__bp25cust) return; window.__bp25cust = true;
 async function load(){
 try{
 var r = await sb.from('customers').select('name,phone,address,last_order_id').order('last_seen', {ascending: false}).limit(2000);
 if(r.error || !r.data) return;
 var strict = false; try{ strict = localStorage.getItem('bp_cust_v2') === '1'; }catch(e){}
 var byKey = {}; if(strict) customerDirectory.forEach(function(x){ var k = normalizePhoneKey(x.phone); if(k && !byKey[k]) byKey[k] = x; });
 r.data.forEach(function(c){ upsertCustomerProfile(c.name, c.phone, c.address, false, c.last_order_id);
  var x = strict && byKey[normalizePhoneKey(c.phone)]; if(x){ if(c.name) x.name = c.name; if(c.address) x.address = c.address; } });
 saveCustomerDirectoryToStorage();
 }catch(e){ bpWarn(e); }
 }
 bpOnShowApp(load, 800);
})();
}catch(e){ console.error("[bp] sezione non caricata: v25-customers: shared customer book from the database (optional table)", e); }

/* ---------- SEZIONE 16: v25-wake: keep screen on, vibrate on new order, unlock audio ---------- */
try{
/* v25-wake: keep screen on, vibrate on new order, unlock audio */
(function(){
 if(window.__bp25wake) return; window.__bp25wake = true;
 var lock = null;
 async function acquire(){
 try{
 if('wakeLock' in navigator && !document.hidden && !el('app').classList.contains('hidden')){
 lock = await navigator.wakeLock.request('screen');
 lock.addEventListener('release', function(){ lock = null; });
 }
 }catch(e){ bpWarn(e); }
 }
 document.addEventListener('visibilitychange', function(){ if(!document.hidden) acquire(); });
 document.addEventListener('pointerdown', function(){
 if(!lock) acquire();
 try{
 if(!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
 if(audioCtx.state === 'suspended') audioCtx.resume();
 }catch(e){ bpWarn(e); }
 }, true);
 bpTimerFor('s16_wake')(function(){ if(!lock) acquire(); }, 60000);
})();
}catch(e){ console.error("[bp] sezione non caricata: v25-wake: keep screen on, vibrate on new order, unlock audio", e); }

/* ---------- SEZIONE 18: v25-sw: register the optional service worker (sw.js next to the page) ---------- */
try{
/* v25-sw: register the optional service worker (sw.js next to the page) */
(function(){
 if(window.__bp25sw) return; window.__bp25sw = true;
 var ok = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
 if('serviceWorker' in navigator && ok){ navigator.serviceWorker.register('sw.js').catch(function(){}); }
})();
}catch(e){ console.error("[bp] sezione non caricata: v25-sw: register the optional service worker (sw.js next to the page)", e); }

/* ---------- SEZIONE 19: v26-offline: work without internet (cache + local order queue + auto sync) ---------- */
try{
/* v26-offline: work without internet (cache + local order queue + auto sync) */
(function(){
 if(window.__bp26off) return; window.__bp26off = true;
 var QK = 'bp_q_orders', SK = 'bp_q_status', CM = 'bp_c_menu', CO = 'bp_c_orders';
 var online = navigator.onLine !== false, flushing = false, lastProbe = 0;
 window.__bpOnline = online;
 function jget(k, d){ try{ var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; }catch(e){ return d; } }
 function jset(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); return true; }catch(e){ return false; } }
 function toast(t, s){ try{ if(typeof rdToast === 'function') rdToast(t, s); }catch(e){ bpWarn(e); } }
 function isIdNum(k){ return /^\d+$/.test(String(k)); }

 var ban = document.createElement('div'); ban.id = 'bpOffBanner'; ban.className = 'hidden no-print';
 ban.style.cssText = 'position:sticky;top:0;z-index:35;background:#b54708;color:#fff;padding:8px 14px;font-weight:850;text-align:center;font-size:14px';
 ban.textContent = '📴 Offline — gli ordini nuovi restano sul dispositivo e partono appena torna la connessione';
 document.body.insertBefore(ban, document.body.firstChild);
 ban.classList.toggle('hidden', online);

 /* ---------- caches (menu + recent orders) ---------- */
 function saveCaches(){
 try{
 if(allMenu.length) jset(CM, allMenu);
 if(orders.length){
 var o = orders.slice(0, 120), its = {};
 o.forEach(function(x){ var a = itemsByOrder.get(x.id); if(a) its[x.id] = a; });
 jset(CO, {orders: o, items: its, ts: Date.now()});
 }
 }catch(e){ bpWarn(e); }
 }
 function hydrate(){
 try{
 if(!allMenu.length){
 var m = jget(CM, null);
 if(m && m.length){ allMenu = (window.bp36 && bp36.sortMenu) ? bp36.sortMenu(m) : m; var b = el('menuCountBadge'); if(b) b.textContent = allMenu.length; renderCategories(); populateProductDropdown(); renderAdminMenu(); }
 }
 if(!orders.length){
 var c = jget(CO, null);
 if(c && c.orders && c.orders.length){
 orders = (window.bpAccFilter && window.BP_ROLE !== 'manager') ? window.bpAccFilter(c.orders) : c.orders; itemsByOrder.clear();
 Object.keys(c.items || {}).forEach(function(k){ itemsByOrder.set(isIdNum(k) ? Number(k) : k, c.items[k]); });
 renderOrders();
 }
 }
 }catch(e){ bpWarn(e); }
 }
 window.bpLoadMenuAfter = window.bpLoadMenuAfter || [];
 window.bpLoadMenuAfter.push(function(){ if(!allMenu.length){ if(!online) hydrate(); } else saveCaches(); });
 window.bpLoadOrdersAfter = window.bpLoadOrdersAfter || [];
 window.bpLoadOrdersAfter.push(function(){ if(!orders.length){ if(!online) hydrate(); } else saveCaches(); });

 /* ---------- local order queue ---------- */
 function qGet(){ return jget(QK, []); }
 function qSet(a){ jset(QK, a); renderQueue(); }
 function rowsFor(q){
 var rows = q.items.map(function(x){
 var m = [...new Set(x.removedIngs || [])].map(function(r){ return bpModLabel('Senza ', r); }).concat([...new Set(x.addedIngs || [])].map(function(a){ return bpModLabel('+ ', a); })).concat(x.menu?['+ Bibita','+ Patatine']:[]).concat((x.drink && x.drink !== 'Coca') ? ['+ ' + x.drink] : []).concat(x.itemNote ? [(/^\s*baby\s*$/i.test(String(x.itemNote)) ? 'BABY' : 'Nota: ' + String(x.itemNote)).replace(/[(),]/g, ' ').trim()] : []).join(', ');
 return {product_name: m ? (window.bpDN ? window.bpDN(x.name) : x.name) + ' (' + m + ')' : (window.bpDN ? window.bpDN(x.name) : x.name), size: x.size, quantity: x.qty, unit_price: x.price, line_total: Math.round(x.price * x.qty * 100) / 100};
 });
 if(q.delivFee > 0) rows.push({product_name: 'Supplemento Consegna', size: 'Servizio', quantity: 1, unit_price: q.delivFee, line_total: q.delivFee});
 { var xr = extraRowFor(q.extra, q.extraWhy); if(xr) rows.push(xr); }
 { var dr = discountRowFor(q.disc, q.discWhy); if(dr) rows.push(dr); }
 (q.promo || []).forEach(function(p){ rows.push(p); });
 return rows;
 }
 function localOrder(q){
 itemsByOrder.set(q.local_id, rowsFor(q));
 return {id: q.local_id, created_at: q.created_at, customer_name: q.customer_name, phone: q.phone, order_type: q.order_type, address: q.address, payment_method: q.payment_method, status: 'Nuovo', notes: q.notes, total: q.total};
 }
 function buildFromForm(){
 var items = [...cart.values()].map(function(x){ return JSON.parse(JSON.stringify(x)); });
 var total = getGrandTotal(), delivFee = getActiveDeliveryFee(), selectedTime = getSelectedDeliveryTime();
 var cashTag = bpCashTagFor(total);
 var userNotes = el('notes').value.trim();
 var tblNo = el('type').value === 'Tavolo' ? (el('tableNo') ? el('tableNo').value.trim() : '') : '';
 return {
 local_id: 'OFF-' + Date.now().toString(36).toUpperCase().slice(-5),
 created_at: window.__bpOrderTs || new Date().toISOString(),
 customer_name: el('customer').value.trim(), phone: el('phone').value.trim(),
 order_type: el('type').value, address: el('type').value === 'Consegna' ? el('address').value.trim() : '',
 table_no: tblNo,
 payment_method: el('payment').value,
 notes: '[⏰ ' + selectedTime + ']' + (cashTag ? ' ' + cashTag : '') + (tblNo ? ' [TAVOLO ' + tblNo + ']' : '') + (userNotes ? ' ' + userNotes : ''),
 total: total, items: items, delivFee: delivFee, extra: getExtraAmount(), extraWhy: getExtraReason(), disc: getDiscountAmount(), discWhy: getDiscountReason(), promo: bpPR()
 };
 }
 function enqueueCurrent(){
 var q = buildFromForm(), arr = qGet(); arr.push(q); qSet(arr);
 try{ upsertCustomerProfile(q.customer_name, q.phone, q.address, true); saveCustomerDirectoryToStorage(); }catch(e){ bpWarn(e); }
 try{ playOrderChime(false); }catch(e){ bpWarn(e); }
 cart.clear(); el('cashGivenInput').value = '';
 try{ el('customerLastOrderBanner').classList.add('hidden'); el('imagePreviewBar').classList.add('hidden'); }catch(e){ bpWarn(e); }
 renderCart();
 ['customer', 'phone', 'address', 'notes', 'voiceSmartInput'].forEach(function(id){ if(el(id)) el(id).value = ''; });
 el('deliveryHour').value = 'Prima possibile'; onTimeHourChange();
 try{ el('voiceTranscriptBar').classList.add('hidden'); }catch(e){ bpWarn(e); }
 setMsg('orderMsg', '📴 Ordine ' + q.local_id + ' salvato OFFLINE (' + euro(q.total) + '). Sarà inviato appena torna la connessione.', 'success');
 return q.local_id;
 }
 if(typeof bpAddSaveLayer === 'function') bpAddSaveLayer(10, async function(next){
 if(!bpConfirmDuplicateOrder()) return; // avviso duplicato (ex patch v31)
 if(!cart.size) return next();
 if(editingOrderId && !online){ setMsg('orderMsg', '📴 Modifica non disponibile offline: riprova quando torna la connessione.', 'error'); return null; }
 if(!editingOrderId && !online){
 if(el('type').value === 'Consegna' && !el('address').value.trim()) return next();
 return enqueueCurrent();
 }
 var r = await next();
 if(cart.size && !editingOrderId && /fetch|network|load failed|timeout|ERR_/i.test((el('orderMsg').textContent || ''))){
 check();
 return enqueueCurrent();
 }
 return r;
 });
 else console.error('[bp] bpAddSaveLayer mancante: salvataggio offline non attivo');
 var spb = el('savePrintOrderBtn');
 if(spb) spb.onclick = async function(){
 if(!cart.size){ setMsg('orderMsg', 'Aggiungi almeno un prodotto.', 'error'); return; }
 spb.disabled = true;
 var id = await doSaveOrder();
 spb.disabled = false;
 if(!id) return;
 var ord = null;
 if(typeof id === 'string' && id.indexOf('OFF-') === 0){
 var q = qGet().filter(function(x){ return x.local_id === id; })[0]; if(q) ord = localOrder(q);
 } else {
 ord = orders.find(function(x){ return x.id === id; });
 if(!ord && sb){ try{ var rr = await sb.from('orders').select('*').eq('id', id).maybeSingle(); ord = rr.data; }catch(e){ bpWarn(e); } }
 }
 if(ord){ await showDetails(ord, true); setTimeout(function(){ printReceiptWindow('80mm'); }, 250); }
 };

 /* ---------- queue panel in "Ordini aperti" ---------- */
 function qBox(){
 var b = el('bpQueueBox'); if(b) return b;
 var anchor = el('statusFilters'); if(!anchor || !anchor.parentNode) return null;
 b = document.createElement('div'); b.id = 'bpQueueBox'; b.className = 'panel hidden';
 b.style.cssText = 'border:2px solid #fdb022;background:#fffaeb;margin-bottom:12px';
 anchor.parentNode.insertBefore(b, anchor);
 b.onclick = function(e){
 var t = e.target.closest('[data-q]'); if(!t) return;
 var act = t.getAttribute('data-q'), i = Number(t.getAttribute('data-i')), arr = qGet();
 if(act === 'sync'){ syncPending(true); return; }
 if(act === 'print' && arr[i]){ Promise.resolve(showDetails(localOrder(arr[i]), true)).then(function(){ setTimeout(function(){ printReceiptWindow('80mm'); }, 250); }); return; }
 if(act === 'del' && arr[i]){ if(confirm('Eliminare questo ordine non ancora inviato?')){ arr.splice(i, 1); qSet(arr); } }
 };
 return b;
 }
 function renderQueue(){
 var b = qBox(); if(!b) return;
 var arr = qGet(); b.classList.toggle('hidden', !arr.length); if(!arr.length) return;
 b.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><strong>📴 In attesa di invio (' + arr.length + ')</strong><button type="button" class="blue btn-sm" data-q="sync">📤 Invia ora</button></div>' +
 arr.map(function(q, i){
 var t = splitTimeAndNotes(q.notes).time;
 return '<div class="order-item-line" style="align-items:center"><span><strong>' + esc(q.local_id) + '</strong> · ' + esc(q.customer_name || 'Cliente') + ' · ⏰ ' + esc(t) + ' · <b>' + euro(q.total) + '</b></span><span style="display:flex;gap:6px"><button type="button" class="secondary btn-sm" data-q="print" data-i="' + i + '">🖨️</button><button type="button" class="secondary btn-sm" data-q="del" data-i="' + i + '">🗑️</button></span></div>';
 }).join('');
 }

 /* ---------- status changes while offline ---------- */
 if(typeof bpAddStatusLayer === 'function') bpAddStatusLayer(10, async function(id, st, next){
 if(!online){
 var p = jget(SK, {}); p[id] = st; jset(SK, p);
 var t = orders.find(function(x){ return x.id === id; }); if(t) t.status = st;
 renderOrders(); toast('📴 Stato salvato offline', 'Verrà inviato appena torna la connessione'); return;
 }
 return next();
 });
 else console.error('[bp] bpAddStatusLayer mancante: stato offline non attivo');

 /* ---------- sync ---------- */
 async function flushStatus(){
 var p = jget(SK, {}), ids = Object.keys(p); if(!ids.length || !sb) return;
 for(var i = 0; i < ids.length; i++){
 try{
 var r = await sb.from('orders').update({status: p[ids[i]]}).eq('id', isIdNum(ids[i]) ? Number(ids[i]) : ids[i]);
 if(r.error) throw r.error; delete p[ids[i]];
 }catch(e){ break; }
 }
 jset(SK, p);
 }
 async function flushQueue(){
 if(flushing || !sb) return 0;
 var arr = qGet(); if(!arr.length) return 0;
 flushing = true; var sent = 0;
 try{
 var uid = null; try{ var ud = await sb.auth.getUser(); uid = ud && ud.data && ud.data.user ? ud.data.user.id : null; }catch(e){ bpWarn(e); }
 for(var i = 0; i < arr.length; i++){
 var q = arr[i];
 try{
 var ex = await sb.from('orders').select('id').eq('created_at', q.created_at).limit(1);
 if(ex.error) throw ex.error;
 var oid = null;
 if(ex.data && ex.data.length){
 oid = ex.data[0].id;
 var has = await sb.from('order_items').select('id').eq('order_id', oid).limit(1);
 if(has.data && has.data.length){ sent++; arr[i] = null; continue; }
 } else {
 var ins = await sb.from('orders').insert({customer_name: q.customer_name, phone: q.phone, order_type: q.order_type, address: q.address, payment_method: q.payment_method, status: 'Nuovo', notes: q.notes, total: q.total, created_by: uid, created_at: q.created_at}).select().single();
 if(ins.error) throw ins.error;
 oid = ins.data.id; knownOrderIds.add(oid);
 }
 var ir = await insertOrderItemsForOrder(oid, q.items, q.delivFee, q.extra, q.extraWhy, q.disc, q.discWhy, q.promo);
 if(ir.error) throw ir.error;
 sent++; arr[i] = null;
 }catch(e){ break; }
 }
 } finally { qSet(arr.filter(Boolean)); flushing = false; }
 return sent;
 }
 async function syncPending(manual){
 if(!sb){ try{ connect(); }catch(e){ bpWarn(e); } }
 if(!sb) return;
 try{ await sb.auth.getSession(); }catch(e){ bpWarn(e); }
 await flushStatus();
 var n = await flushQueue();
 if(n){ toast('✅ ' + n + ' ordini inviati', 'Sincronizzazione completata'); try{ await loadOrders(); }catch(e){ bpWarn(e); } }
 else if(manual){ toast('Nessun ordine inviato', qGet().length ? 'Connessione non ancora disponibile' : 'Coda vuota'); }
 }

 /* ---------- connectivity ---------- */
 async function probe(){
 var base = ((el('sbUrl') && el('sbUrl').value) || FALLBACK_URL).trim().replace(/\/$/, '');
 var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
 var tm = ctl ? setTimeout(function(){ ctl.abort(); }, 4000) : null;
 try{ await fetch(base + '/auth/v1/health', {mode: 'no-cors', cache: 'no-store', signal: ctl ? ctl.signal : undefined}); return true; }
 catch(e){ return false; }
 finally{ if(tm) clearTimeout(tm); }
 }
 async function setOnline(ok){
 lastProbe = Date.now();
 if(ok === online) return;
 online = ok; window.__bpOnline = ok; ban.classList.toggle('hidden', ok);
 if(!ok){ hydrate(); toast('📴 Offline', 'Gli ordini nuovi verranno salvati sul dispositivo'); return; }
 toast('✅ Connessione ripristinata', 'Sincronizzazione in corso…');
 await syncPending(false);
 try{ await loadOrders(); await loadMenu(); }catch(e){ bpWarn(e); }
 }
 async function check(){ await setOnline(await probe()); }
 window.addEventListener('online', check); window.addEventListener('offline', check);
 bpTimerFor('s19_probe')(check, 30000);
 bpTimerFor('s19_sync')(function(){ if(online && (qGet().length || Object.keys(jget(SK, {})).length)) syncPending(false); }, 25000);

 /* ---------- enter the app without internet (saved login on this device) ---------- */
 function storedSession(){
 try{
 for(var i = 0; i < localStorage.length; i++){
 var k = localStorage.key(i);
 if(/^sb-.*-auth-token$/.test(k)){
 var v = JSON.parse(localStorage.getItem(k));
 if(v && v.user) return v;
 if(v && v.currentSession && v.currentSession.user) return v.currentSession;
 }
 }
 }catch(e){ bpWarn(e); }
 return null;
 }
 if(typeof bpAddDirectEnterLayer !== 'function') console.error('[bp] bpAddDirectEnterLayer mancante: ingresso offline non attivo');
 else bpAddDirectEnterLayer(20, async function(next){
 if(Date.now() - lastProbe > 8000) await check();
 if(!online){
 var s = storedSession();
 if(s){ showApp({email: (s.user && s.user.email) || 'Cassa (offline)'}); hydrate(); return; }
 setMsg('loginMsg', '📴 Nessuna connessione e nessun accesso salvato su questo dispositivo: collegati almeno una volta online con il PIN.', 'error');
 return;
 }
 return next();
 });

 window.__bpOff = {check: check, setOnline: setOnline, flush: flushQueue, syncPending: syncPending, qGet: qGet, hydrate: hydrate, saveCaches: saveCaches, jget: jget};
 renderQueue(); if(!online) hydrate(); check();
})();
}catch(e){ console.error("[bp] sezione non caricata: v26-offline: work without internet (cache + local order queue + auto sync)", e); }

/* ---------- SEZIONE 20: 1. تحميل فوري للمنيو والطلبات من الكاش (0 ثانية عند الفتح) ---------- */
try{
(function initBpV27Patch(){
 if(window.__bpV27) return;
 window.__bpV27 = true;

 /* 1. تحميل فوري للمنيو والطلبات من الكاش (0 ثانية عند الفتح) */
 if(window.__bpOff && typeof window.__bpOff.hydrate === 'function'){
 try{ window.__bpOff.hydrate(); }catch(e){ bpWarn(e); }
 }

 /* 2. أزرار وقت سريعة بلمسة واحدة تحت زر الوقت مباشرة */
 function injectQuickTimePills(){
 var tBtn = el('pkTimeBtn') || el('deliveryHour');
 if(!tBtn || el('bp27TimePills')) return;
 var bar = document.createElement('div');
 bar.id = 'bp27TimePills';
 bar.className = 'bp27-time-pills';
 var steps = [
 {lbl: '⚡ Subito', mins: 0},
 {lbl: '+15m', mins: 15},
 {lbl: '+30m', mins: 30},
 {lbl: '+45m', mins: 45},
 {lbl: '+1h', mins: 60}
 ];
 bar.innerHTML = steps.map(function(s){
 return '<button type="button" class="bp27-tpill" data-addm="' + s.mins + '">' + s.lbl + '</button>';
 }).join('');
 tBtn.parentNode.insertBefore(bar, tBtn.nextSibling);

 bar.onclick = function(e){
 var b = e.target.closest('[data-addm]');
 if(!b) return;
 var m = Number(b.getAttribute('data-addm'));
 if(m === 0){
 setDeliveryTimeDropdown('Prima possibile');
 } else {
 var d = new Date(Date.now() + m * 60000);
 var hh = d.getHours(), mm = Math.ceil(d.getMinutes() / 15) * 15;
 if(mm === 60){ hh++; mm = 0; }
 if(hh < 11) hh = 11;
 if(hh > 23) hh = 23;
 setDeliveryTimeDropdown(String(hh).padStart(2,'0') + ':' + String(mm).padStart(2,'0'));
 }
 if(typeof refreshTimeBtn === 'function') refreshTimeBtn();
 if(typeof rdAccRefresh === 'function') rdAccRefresh();
 bar.querySelectorAll('.bp27-tpill').forEach(function(x){ x.classList.remove('on'); });
 b.classList.add('on');
 };
 }
 setTimeout(injectQuickTimePills, 500);

 /* 3. ضبط رسوم التوصيل تلقائياً للقرى البعيدة (config/tenant.js: geo.outerTownsRe و geo.outerMinFee) */
 var addrInput = el('address');
 var OUTER_TOWNS = window.BP_OUTER_RE || /(?!)/, OUTER_MIN = Number(bpTenantGeo().outerMinFee) || 0;
 if(addrInput){
 addrInput.addEventListener('input', function(){
 var val = addrInput.value.trim();
 var feeSel = el('deliveryFeeSelect');
 if(!feeSel || !val) return;
 if(OUTER_MIN > 0 && OUTER_TOWNS.test(val) && Number(feeSel.value) < OUTER_MIN){
 feeSel.value = String(OUTER_MIN);
 if(typeof onDeliveryFeeChange === 'function') onDeliveryFeeChange();
 if(typeof refreshFeeSeg === 'function') refreshFeeSeg();
 }
 });
 }

 /* 4. (stampa -> In preparazione: ora dentro printReceiptWindow/showDetails) */

 /* 5. تبديل طريقة الدفع (Contanti ⇄ Carta) بلمسة واحدة من كارت الطلب المفتوح */
 document.addEventListener('click', async function(e){
 var sw = e.target.closest('[data-quick-pay-id]');
 if(!sw) return;
 e.preventDefault(); e.stopPropagation();
 var ordId = Number(sw.getAttribute('data-quick-pay-id'));
 var list = (typeof orders !== 'undefined' && orders) ? orders : (window.orders || []);
 var stor = !!sw.closest('#allOrders'); /* b38.40: stesso tocco anche nello Storico */
 var live = list.find(function(x){ return Number(x.id) === ordId; });
 var ord = stor ? (window.__storList || []).find(function(x){ return Number(x.id) === ordId; }) : live;
 if(!ord) return;
 if(bpIsApp(ord)) return; /* App Delivery: non si cambia con il tocco rapido */
 if(sw.__busy) return; sw.__busy = true;
 window.__bpHoldRender = Date.now() + 1500; /* nessun ridisegno della lista subito dopo il tocco */
 var prev = ord.payment_method;
 var nextPay = String(prev || '').toLowerCase().includes('contanti') ? 'Carta' : 'Contanti';
 ord.payment_method = nextPay;
 sw.innerHTML = bpPayIcon(nextPay) + ' ' + nextPay + ' 🔁';
 try{ if(navigator.vibrate) navigator.vibrate(30); }catch(_){}
 try{
  var client = (typeof sb !== 'undefined' && sb) ? sb : window.sb;
  if(!client) throw new Error('no-db');
  var q = client.from('orders').update({payment_method: nextPay}).eq('id', ordId);
  var r = await (stor ? q.select('id') : q);
  if(r && r.error) throw r.error;
  if(stor){
   if(r && r.data && !r.data.length) throw new Error('nessuna riga modificata');
   if(live) live.payment_method = nextPay;
   try{ bpFlash('✅ #' + ordId + ': ' + prev + ' → ' + nextPay); }catch(_){}
   /* totali del giorno e contatori dei filtri: ricarica lo Storico (una volta sola se si toccano più ordini) */
   clearTimeout(window.__bpStorPayT);
   window.__bpStorPayT = setTimeout(function(){ window.__storKeep = ordId; Promise.resolve(window.__storReload && window.__storReload()).then(function(){ return loadOrders(); }).catch(function(e){ console.warn('[bp]', e); }); }, 1600);
  }
  if(typeof renderCassaReport === 'function') renderCassaReport();
 }catch(err){
  ord.payment_method = prev;
  sw.innerHTML = bpPayIcon(prev) + ' ' + prev + ' ⚠️ non salvato';
  console.error('[bp] cambio pagamento fallito', err);
 }
 sw.__busy = false;
 }, true);

 function decoratePaymentSwitches(sel){
 if(document.hidden && !sel) return;
 document.querySelectorAll(sel || '#openOrders .order').forEach(function(card){
 var h3 = card.querySelector('h3');
 if(!h3) return;
 var m = /#(\d+)/.exec(h3.textContent);
 if(!m) return;
 var pLine = card.querySelector('p');
 if(!pLine || pLine.querySelector('[data-quick-pay-id]')) return;
 pLine.innerHTML = pLine.innerHTML.replace(/(<span class="uxi [^"]*" data-pay="(?:Contanti|Carta)">[\s\S]*?<\/span>)\s*([^<·]+)/, '<span class="bp27-pay-switch" data-quick-pay-id="' + m[1] + '" title="Tocca per cambiare Contanti / Carta">$1 $2 🔁</span>');
 });
 }

 __renderOrdersHooks.push(function(){
 decoratePaymentSwitches();
 });
 /* b38.40: le schede dello Storico (solo manager e cassa) */
 var storBox = el('allOrders');
 if(storBox) new MutationObserver(function(){
  if(document.body.getAttribute('data-role') !== 'viewer') decoratePaymentSwitches('#allOrders .order');
 }).observe(storBox, {childList: true});

 /* 6. تحسين إرسال طابور الأوفلاين التلقائي وإظهار الخطأ الحقيقي إن وجد */
 window.addEventListener('online', function(){
 setTimeout(function(){
 if(window.__bpOff && typeof window.__bpOff.syncPending === 'function'){
 window.__bpOff.syncPending(false);
 }
 }, 3000);
 });
})();
}catch(e){ console.error("[bp] sezione non caricata: 1. تحميل فوري للمنيو والطلبات من الكاش (0 ثانية عند الفتح)", e); }

/* ---------- SEZIONE 21: v27 ULTRA SPEED & OFFLINE FIX PATCH ---------- */
try{
