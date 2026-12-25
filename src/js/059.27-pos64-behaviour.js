/* ===== POS64 · behaviour ===== */
(function(){
 if(window.__pos64) return; window.__pos64 = 1;
 var $=function(s,r){return (r||document).querySelector(s)}, $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
 var root=document.documentElement;
 function safe(f){try{f()}catch(e){console.warn('[pos64]',e)}}
 function mobile(){return window.innerWidth<900}
 function phone(){return mobile()||(window.innerHeight<=560&&!(window.bpTabDev&&bpTabDev()))} /* b38.471: تليفون بالعرض أعرض من 900 وكانت السلة ما بتفتحش */
 root.classList.add('pos64'); /* b38.41: le piastrelle sono l'unica interfaccia (pos64_off ignorato) */
 try{ localStorage.removeItem('pos64_off'); }catch(e){}

 function measure(){
 var h=$('header'), top=92; if(h){ top=Math.max(0,Math.round(h.getBoundingClientRect().bottom)); }
 var nav=$('#bpNav'), left=0, bot=0;
 if(nav && !nav.classList.contains('hidden')){
 var r=nav.getBoundingClientRect();
 if(r.width<r.height){ left=Math.round(r.right); } else { bot=Math.max(0,Math.round(window.innerHeight-r.top)); }
 }
 var s=root.style; s.setProperty('--p64-top',top+'px'); s.setProperty('--p64-left',left+'px'); s.setProperty('--p64-bot',bot+'px');
 }
 var WIN={cust:['👤','Cliente'],time:['⏰','Orario'],note:['📝','Note'],extra:['➕','Extra'],cash:['💵','Resto']};
 function setScreen(s){
 root.classList.toggle('p64-ticket', s==='ticket' && phone());
 closeWin(); safe(measure);
 }
 function openWin(n){ var w=$('#p64Win'); if(!w) return; if(w.getAttribute('data-open')===n){ closeWin(); return; } w.setAttribute('data-open',n); sync(); }
 function closeWin(){ var w=$('#p64Win'); if(w) w.removeAttribute('data-open'); sync(); }
 function forceOpen(d){ if(!d) return; d.open=true; if(!d.__p64){ d.__p64=1; d.addEventListener('toggle',function(){ if(!d.open && root.classList.contains('pos64')) d.open=true; }); } }

 function build(){
 var panels=$$('#newTab .grid > section.panel'); var L=panels[0], R=panels[1];
 if(!L||!R||!$('#bpOrder')||!$('#bpMenu')) return false;
 if($('#p64Head')) return true;
 var head=document.createElement('div'); head.id='p64Head';
 var mid=document.createElement('div'); mid.id='p64Mid';
 var foot=document.createElement('div'); foot.id='p64Foot';
 var win=document.createElement('div'); win.id='p64Win';
 var tl=$('.topline',R);
 if(tl){ head.appendChild(tl); var back=document.createElement('button'); back.type='button'; back.id='p64Back'; back.textContent='‹ Torna al menu'; tl.insertBefore(back,tl.firstChild); }
 head.appendChild($('#bpOrder'));
 var bar=document.createElement('div'); bar.id='p64Bar';
 bar.innerHTML=Object.keys(WIN).map(function(k){return '<button type="button" data-w="'+k+'"><span>'+WIN[k][0]+'</span><b>'+WIN[k][1]+'</b></button>'}).join('');
 head.appendChild(bar);
 var cartAcc=$('#bpAccCart'); forceOpen(cartAcc); mid.appendChild(cartAcc); mid.appendChild(win);
 function mk(key,title,nodes){
 var w=document.createElement('div'); w.className='p64w'; w.setAttribute('data-w',key);
 w.innerHTML='<div class="p64wt"><span>'+title+'</span><button type="button" data-close="1">✕</button></div>';
 nodes.forEach(function(n){ if(n){ if(n.tagName==='DETAILS') forceOpen(n); w.appendChild(n); } });
 win.appendChild(w);
 }
 var extras=$$('#newTab .extra-box');
 mk('cust','👤 Cliente',[$('#rdAccCust')]);
 mk('time','⏰ Orario',[$('#bpoPills'),(function(){var b=document.createElement('button');b.type='button';b.className='secondary';b.style.cssText='width:100%;margin-top:8px;min-height:48px';b.textContent='🕒 Scegli orario preciso';b.onclick=function(){safe(function(){openTimePicker()})};return b})()]);
 mk('note','📝 Note & rapidi',[$('#bpoQuick'),$('#rdAccNote')]);
 mk('extra','➕ Extra · Consegna · Sconto',[$('#deliveryFeeRow'),extras[0],extras[1],$('#loyaltyBox')]);
 mk('cash','💵 Contanti & resto',[$('#rdAccPay')]);
 ['#subtotalsBox','#newTab .total','#bpCartVou','#bpCartPaid','#newTab .actions','#orderMsg'].forEach(function(s){ var n=$(s,R)||$(s); if(n) foot.appendChild(n); });
 R.appendChild(head); R.appendChild(mid); R.appendChild(foot);
 // voce: sposta box assistente nel pannello sinistro (finestra)
 var vb=$('#voiceOrderBox'); if(vb && vb.parentNode!==L) L.appendChild(vb);
 // barra carrello mobile
 var cb=document.createElement('button'); cb.type='button'; cb.id='p64CartBar'; cb.innerHTML='<span id="p64CartTxt"></span><span>Ordine ›</span>'; L.appendChild(cb);
 cb.onclick=function(){ setScreen('ticket'); };
 // pulsante assistente nella barra menu
 var top=$('#bpMenu .bpm-top');
 if(top && !$('#p64Voice')){ var vbn=document.createElement('button'); vbn.type='button'; vbn.id='p64Voice'; vbn.className='bpm-ib'; vbn.innerHTML='<span class="p64v-ic">🤖</span><span class="p64v-tx">Smart</span>'; vbn.title='Foto / vocale / testo'; vbn.onclick=function(){ if(window.bpSmart){ bpSmart.open(); return; } var on=root.classList.toggle('p64-voice'); if(on){ var ra=$('#rdAccVoice'); if(ra) ra.open=true; var vt=$('#voiceOrderBox .voice-top'); if(vt) vt.classList.add('hidden'); } }; top.appendChild(vbn); }
 // eventi
 bar.onclick=function(e){ var b=e.target.closest('[data-w]'); if(!b) return; var k=b.getAttribute('data-w'); if(k==='time'){ closeWin(); safe(function(){ openTimePicker(); }); return; } if(k==='cash' && window.bpRestoUI){ closeWin(); bpRestoUI.cart(); return; } openWin(k); };
 win.onclick=function(e){ if(e.target.closest('[data-close]')) closeWin(); };
 $('.p64w[data-w="time"]',win).addEventListener('click',function(e){ if(e.target.closest('.bp27-tpill')) setTimeout(closeWin,150); });
 $('#p64Back').onclick=function(){ setScreen('menu'); };
 L.addEventListener('click',function(e){ if(e.target.closest('.bpm-tile') && $('#p64Win').getAttribute('data-open')) closeWin(); });
 ['saveOrder','savePrintOrderBtn'].forEach(function(id){ var b=document.getElementById(id); if(!b) return; b.addEventListener('click',function(){
 var n=0, iv=setInterval(function(){ n++; var empty=false; try{ empty=cartCount()===0; }catch(e){} if(empty){ clearInterval(iv); setScreen('menu'); } if(n>16) clearInterval(iv); },500); }); });
 var eb=$('#editingOrderBanner'); if(eb) new MutationObserver(function(){ if(!eb.classList.contains('hidden')) setScreen('ticket'); }).observe(eb,{attributes:true,attributeFilter:['class']});
 document.addEventListener('keydown',function(e){ if(e.key==='Escape') closeWin(); });
 measure(); sync(); return true;
 }
 function cartCount(){ var n=0; cart.forEach(function(it){ n+=Number(it.qty||0); }); return n; }
 function adopt(){
 var win=$('#p64Win'); if(!win) return;
  /* riparazione: le sezioni nelle finestre devono restare aperte e dentro la finestra giusta (finestra Cliente vuota) */
  try{
   var cw=$('.p64w[data-w="cust"]',win), cu=$('#rdAccCust');
   if(cw && cu && !cw.contains(cu)){ cw.appendChild(cu); }
   $$('details',win).forEach(function(d){ if(!d.open) d.open=true; });
  }catch(e){}
 var q=$('#bpoQuick'), nw=$('.p64w[data-w="note"]',win);
 if(q && nw && q.parentNode!==nw){ var t=$('.p64wt',nw); t.after(q); }
 var p=$('#bpoPills'), tw=$('.p64w[data-w="time"]',win);
 if(p && tw && p.parentNode!==tw){ var t2=$('.p64wt',tw); t2.after(p); }
 }
 function val(id){ var e=document.getElementById(id); return e? (e.value||'').trim():''; }
 function sync(){
 var bar=$('#p64Bar'); if(!bar) return;
 var win=$('#p64Win'), open=win&&win.getAttribute('data-open');
 var tb=$('#bpoTime b'), tt=tb? tb.textContent.trim():'';
 var dots={cust:!!(val('customer')||val('phone')||val('address')),note:!!val('notes'),extra:parseFloat(val('extraAmountInput'))>0||parseFloat(val('discountAmountInput'))>0,time:tt&&tt!=='Subito',cash:(function(){try{return bpCashGiven(getGrandTotal())>0;}catch(e){return false;}})()};
 $$('[data-w]',bar).forEach(function(b){ var k=b.getAttribute('data-w'); b.classList.toggle('on',open===k); b.classList.toggle('dot',!!dots[k]);
 var l=$('b',b); var txt=WIN[k][1]; if(k==='cust'&&val('customer')) txt=val('customer'); if(k==='time'&&tt) txt=tt; if(l&&l.textContent!==txt) l.textContent=txt; });
 var n=0,tot='€ 0,00'; try{ n=cartCount(); tot=euro(getGrandTotal()); }catch(e){}
 var t=$('#p64CartTxt'); var s='🛒 '+n+' pz · '+tot; if(t&&t.textContent!==s) t.textContent=s;
 var cb=$('#p64CartBar'); if(cb) cb.classList.toggle('empty',!n);
 }
 /* colori per categoria */
 var RULES=[[/pizz/,'#d92d20'],[/panin|kebab|burger/,'#f79009'],[/piadin|wrap/,'#ca8504'],[/bibit|bevand|drink|acqua|cola|pepsi|birr|vino/,'#1570ef'],[/dolc|dessert|gelat|tiramis/,'#d444a0'],[/insal/,'#16b364'],[/frit|antipast|stuzz|contorn/,'#7a5af8'],[/calzon|focacc/,'#b54708']];
 function colorOf(cat){ var c=(cat||'').toLowerCase(); for(var i=0;i<RULES.length;i++) if(RULES[i][0].test(c)) return RULES[i][1]; var h=0; for(var j=0;j<c.length;j++) h=(h*31+c.charCodeAt(j))%360; return 'hsl('+h+',60%,42%)'; }
 window.bpCatColor=function(c){ try{ return colorOf(c); }catch(e){ return ''; } }; /* b38.154: اللون يتكتب مع البلاطة نفسها */
 function paint(){
 var m=[]; try{ m=getActiveMenu(); }catch(e){}
 var byId={}; m.forEach(function(p){ byId[String(p.id)]=p; });
 $$('#bpmGrid .bpm-tile').forEach(function(t){ var p=byId[t.getAttribute('data-id')]; if(!p) return; var c=colorOf(p.category); if(t.style.getPropertyValue('--cc')!==c) t.style.setProperty('--cc',c); });
 $$('#bpmCats .bpm-chip').forEach(function(ch){ var k=ch.getAttribute('data-cat'); if(k==='__top'||k==='__all') return; var c=colorOf(k); if(ch.style.getPropertyValue('--cc')!==c) ch.style.setProperty('--cc',c); });
 }
 function watch(){ ['bpmGrid','bpmCats'].forEach(function(id){ var e=document.getElementById(id); if(e && !e.__p64){ e.__p64=1; new MutationObserver(function(){ safe(paint); }).observe(e,{childList:true}); } }); }
 setInterval(function(){ if(document.hidden) return; safe(function(){ build(); adopt(); watch(); paint(); sync(); measure(); }); },400);
 window.addEventListener('resize',function(){ if(!phone()) root.classList.remove('p64-ticket'); safe(measure); });
 window.pos64={setScreen:setScreen,openWin:openWin};
})();
 
/* ---------- v65: Indietro (smart order) + sezioni comprimibili + sicurezza ---------- */
try{(function(){
 if(window.__bp65) return; window.__bp65 = true;

 /* sicurezza: i link esterni aperti con window.open non ricevono window.opener */
 var _open = window.open;
 window.open = function(u, t, f){
 if(typeof u === 'string' && /^https?:/i.test(u)) return _open.call(window, u, t || '_blank', (f ? f + ',' : '') + 'noopener,noreferrer');
 return _open.apply(window, arguments);
 };

 /* ===== Indietro: ripristina form + carrello com'erano prima dell'ultima estrazione ===== */
 var IDS = ['customer','phone','address','notes','type','payment','cashGivenInput','voiceSmartInput','deliveryHour','deliveryMinute'];
 var stack = [], busy = 0;
 function clone(v){ try{ return structuredClone(v); }catch(e){ return JSON.parse(JSON.stringify(v)); } }
 function snap(){
 var f = {}; IDS.forEach(function(id){ var x = el(id); if(x) f[id] = x.value; });
 var c = []; cart.forEach(function(v, k){ c.push([k, clone(v)]); });
 stack.push({f: f, c: c}); if(stack.length > 10) stack.shift(); sync();
 }
 function sync(){}
 function back(){
 var __rt = document.documentElement; if(__rt.classList.contains('p64-voice')){ __rt.classList.remove('p64-voice'); return; } var st = stack.pop(); if(!st){ if(window.bpTabBack) window.bpTabBack(); return; }
 IDS.forEach(function(id){ var x = el(id); if(x && id in st.f && id !== 'deliveryMinute') x.value = st.f[id]; });
 cart.clear(); st.c.forEach(function(e){ cart.set(e[0], clone(e[1])); });
 try{ toggleAddress(); }catch(e){ bpWarn(e); }
 try{ onPaymentMethodChange(); }catch(e){ bpWarn(e); }
 try{ onTimeHourChange(); if(el('deliveryMinute') && st.f.deliveryMinute) el('deliveryMinute').value = st.f.deliveryMinute; }catch(e){ bpWarn(e); }
 try{ var bar = el('voiceTranscriptBar'); if(bar) bar.classList.add('hidden'); }catch(e){}
 try{ renderCart(); }catch(e){ bpWarn(e); }
 sync();
 }
 function wrap(name){
 var fn = window[name]; if(typeof fn !== 'function') return;
 window[name] = function(){
 if(!busy) snap(); busy++;
 var r; try{ r = fn.apply(this, arguments); }catch(e){ busy--; throw e; }
 if(r && typeof r.then === 'function') return r.finally(function(){ busy--; openSmart(); });
 busy--; openSmart(); return r;
 };
 }
 ['analyzeMediaOrTextWithGemini'].forEach(wrap);
 /* b28: runFullOrderExtraction non passa piu' da wrap(): stesso snapshot/openSmart (stesso `busy`) come livello 20 */
 if(typeof bpAddExtractLayer === 'function') bpAddExtractLayer(20, function(useAi, next){
 if(!busy) snap(); busy++;
 var r; try{ r = next(useAi); }catch(e){ busy--; throw e; }
 if(r && typeof r.then === 'function') return r.finally(function(){ busy--; openSmart(); });
 busy--; openSmart(); return r;
 });
 else console.error('[bp] bpAddExtractLayer mancante: snapshot indietro (estrazione) non attivo');
 /* b24: processSpokenOrder non e' piu' avvolta da wrap(): stesso snapshot/openSmart come livello 40 */
 if(typeof bpAddSpokenLayer === 'function') bpAddSpokenLayer(40, function(t, isAuto, next){
 if(!busy) snap(); busy++;
 var r; try{ r = next(t, isAuto); }catch(e){ busy--; throw e; }
 if(r && typeof r.then === 'function') return r.finally(function(){ busy--; openSmart(); });
 busy--; openSmart(); return r;
 });
 else console.error('[bp] bpAddSpokenLayer mancante: snapshot indietro (voce) non attivo');
 var bar = document.querySelector('#voiceOrderBox .voice-actions-bar');
 if(bar){
 var b = document.createElement('button'); b.type = 'button'; b.id = 'bpSmartBack'; b.className = 'secondary';
 b.textContent = '✕ Chiudi'; b.title = "Chiudi la schermata dell'ordine con l'AI";
 b.onclick = function(){
 var rt = document.documentElement;
 if(rt.classList.contains('p64-voice')){ rt.classList.remove('p64-voice'); return; }
 var ra = document.getElementById('rdAccVoice'); if(ra) ra.open = false;
 };
 b.style.cssText = 'background:linear-gradient(135deg,#d9362a,#a81e15)!important;color:#fff!important;border:0!important;font-weight:900';
 bar.insertBefore(b, bar.firstChild);
 }

 /* ===== sezioni comprimibili (aperte di default) ===== */
 function isHead(c){ return /^H[23]$/.test(c.tagName) || c.classList.contains('voice-top') || (c.classList.contains('topline') && c.querySelector('h2,h3')); }
 function setOpen(h, open){
 var t = h.querySelector(':scope > .bp-sec-tg, :scope > * > .bp-sec-tg'); if(!t) return;
 t.setAttribute('aria-expanded', open ? 'true' : 'false');
 (h._bpBody || []).forEach(function(e){
 e.classList.toggle('bp-sec-hidden', !open);
 if(open){ e.classList.add('bp-sec-in'); setTimeout(function(){ e.classList.remove('bp-sec-in'); }, 260); }
 });
 }
 function openSmart(){ var h = document.querySelector('#voiceOrderBox .voice-top'); if(h && h._bpBody) setOpen(h, true); }
 function scan(){
 var roots = Array.prototype.slice.call(document.querySelectorAll('.panel, #voiceOrderBox'));
 roots.forEach(function(p){
 if(p.closest('#loginScreen') || p.classList.contains('cassa-locked-box')) return;
 var kids = Array.prototype.slice.call(p.children), heads = kids.filter(isHead);
 heads.forEach(function(h){
 if(h.dataset.bpSec) return;
 var body = [], n = h.nextElementSibling;
 while(n && !isHead(n)){ if(!/^(SCRIPT|STYLE)$/.test(n.tagName)) body.push(n); n = n.nextElementSibling; }
 if(!body.length) return;
 h.dataset.bpSec = '1'; h._bpBody = body;
 var t = document.createElement('button'); t.type = 'button'; t.className = 'bp-sec-tg'; t.title = 'Comprimi / espandi';
 t.setAttribute('aria-expanded', 'true');
 t.onclick = function(ev){ ev.stopPropagation(); setOpen(h, t.getAttribute('aria-expanded') !== 'true'); };
 if(/^H[23]$/.test(h.tagName)) h.classList.add('bp-sec-h2');
 h.appendChild(t);
 });
 });
 }
 var tm; function later(){ clearTimeout(tm); tm = setTimeout(scan, 400); }
 var REL = '.panel,h2,h3,.voice-top,.topline';
 new MutationObserver(function(ms){
  if(window.BP_PERF && BP_PERF.obs === 0) return later();
  for(var i = 0; i < ms.length; i++){ var an = ms[i].addedNodes; for(var j = 0; j < an.length; j++){ var n = an[j]; if(n.nodeType === 1 && ((n.matches && n.matches(REL)) || (n.querySelector && n.querySelector(REL)))) return later(); } }
 }).observe(document.body, {childList: true, subtree: true});
 scan();
})();}catch(e){ console.error('[bp] v65', e); }

/* ---------- v66: foto prodotti (colonna menu.image_url) + Indietro tra tab ---------- */
try{(function(){
 if(window.__bp66) return; window.__bp66 = true;
 function okUrl(u){ return typeof u === 'string' && /^https:\/\/[^\s"'<>`]+$/.test(u); }

 /* l'icona del prodotto diventa la foto, se presente (pulsanti rapidi, liste, menu) */
 var _pi = prodIcon;
 prodIcon = function(p){
 var e = _pi(p);
 return (p && okUrl(p.image_url)) ? '<img class="bp-pimg" src="' + p.image_url + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.outerHTML=\'' + e + '\'">' : e;
 };
 window.bpThumb = function(p){
 var u = p && p.image_url;
 return '<button type="button" class="bp-thumb" data-bpimg="' + esc(p.id) + '" title="Foto: tocca per cambiare">' +
 (function(){ var cu = ''; try{ if(window.bpProdPhotoHas && bpProdPhotoHas(p.id) && window.bpPhotoSrc) cu = bpPhotoSrc(p); }catch(x){} if(cu) return '<img class="bp-pimg" src="' + cu + '" alt="">'; return okUrl(u) ? '<img class="bp-pimg" src="' + u + '" alt="" loading="lazy" referrerpolicy="no-referrer">' : '🖼️'; })() + '</button>';
 };

 async function saveImg(id, name, url){
 if(url && !okUrl(url)){ alert('Il link foto deve iniziare con https://'); return false; }
 if(!id){ var c = allMenu.filter(function(x){ return x.name === name; }).sort(function(a, b){ return Number(b.id) - Number(a.id); })[0]; id = c && c.id; }
 if(!id) return false;
 var cur = allMenu.find(function(x){ return String(x.id) === String(id); });
 if(cur && (cur.image_url || '') === url) return true;
 var r = await sb.from('menu').update({image_url: url || null}).eq('id', id);
 if(r.error){ alert('Foto non salvata: ' + r.error.message + '\nEsegui in Supabase (SQL Editor):\nalter table menu add column if not exists image_url text;'); return false; }
 await loadMenu(); return true;
 }
 function photoSheet(p){
 if(typeof BP_ROLE !== 'undefined' && BP_ROLE !== 'manager'){ alert('Solo il responsabile può cambiare le foto.'); return; }
 var old = document.getElementById('bpPSheet'); if(old) old.remove();
 var ov = document.createElement('div'); ov.id = 'bpPSheet'; ov.className = 'no-print';
 ov.style.cssText = 'position:fixed;inset:0;z-index:100002;background:rgba(16,24,40,.6);display:flex;align-items:flex-end;justify-content:center';
 var has = window.bpProdPhotoHas && bpProdPhotoHas(p.id);
 ov.innerHTML = '<div class="bpps-sh"><div class="bpps-hd"><b>' + esc(p.name) + '</b><button type="button" data-x>✕</button></div><div class="bpps-st" id="bpPsSt">Scegli come aggiungere la foto · اختر طريقة إضافة الصورة</div><div class="bpps-g">' +
 '<label class="bpps-b">📷<span>Scatta · كاميرا</span><input type="file" accept="image/*" capture="environment" hidden data-pf></label>' +
 '<label class="bpps-b">🖼️<span>Galleria · المعرض</span><input type="file" accept="image/*" hidden data-pf></label>' +
 '<button type="button" class="bpps-b" data-link>🔗<span>Link https</span></button>' +
 '<button type="button" class="bpps-b" data-rm>🗑️<span>Togli foto</span></button></div></div>';
 ov.addEventListener('click', function(e){
 if(e.target === ov || e.target.closest('[data-x]')){ ov.remove(); return; }
 if(e.target.closest('[data-link]')){ var u = prompt('Link foto (https://...). Lascia vuoto per rimuoverla.', p.image_url || ''); if(u === null) return; saveImg(p.id, p.name, u.trim()).then(function(){ ov.remove(); try{ renderAdminMenu(); }catch(x){} }); return; }
 if(e.target.closest('[data-rm]')){ var done = function(){ ov.remove(); try{ renderAdminMenu(); }catch(x){} }; var pr = (has && window.bpProdPhotoDel) ? bpProdPhotoDel(p.id) : Promise.resolve(); Promise.resolve(pr).then(function(){ return p.image_url ? saveImg(p.id, p.name, '') : true; }).then(done); return; }
 });
 ov.addEventListener('change', function(e){
 var f = e.target.files && e.target.files[0]; if(!f || !e.target.hasAttribute('data-pf')) return;
 var st = document.getElementById('bpPsSt'); if(st) st.textContent = '⏳ ...';
 bpProdPhotoSet(p.id, f, function(t){ if(st) st.textContent = t; }).then(function(){ setTimeout(function(){ ov.remove(); try{ renderAdminMenu(); }catch(x){} }, 900); }).catch(function(){ if(st) st.textContent = '⚠️ foto non valida'; });
 });
 document.body.appendChild(ov);
 }
 document.addEventListener('click', function(e){
 var b = e.target.closest && e.target.closest('[data-bpimg]'); if(!b) return;
 var p = allMenu.find(function(x){ return String(x.id) === b.getAttribute('data-bpimg'); }); if(!p) return;
 photoSheet(p);
 });

 /* campo foto nella scheda prodotto */
 var nameF = el('prodName') && el('prodName').closest('.field');
 if(nameF){
 var f = document.createElement('div'); f.className = 'field full';
 f.innerHTML = '<label>🖼️ Foto del prodotto <span class="muted">(link https://, es. da Unsplash o Pexels)</span></label>' +
 '<input id="prodImage" placeholder="https://images.unsplash.com/..."><div class="muted" id="prodImageLinks" style="margin-top:4px"></div>';
 nameF.parentNode.insertBefore(f, nameF.nextSibling);
 var links = function(){
 var q = encodeURIComponent((el('prodName').value || 'pizza').trim());
 el('prodImageLinks').innerHTML = '🔎 Cerca foto gratis: <a href="https://unsplash.com/s/photos/' + q + '" target="_blank" rel="noopener noreferrer">Unsplash</a> · <a href="https://www.pexels.com/search/' + q + '/" target="_blank" rel="noopener noreferrer">Pexels</a>';
 };
 el('prodName').addEventListener('input', links);
 }
 var _op = openProductModal;
 openProductModal = function(p){
 var r = _op.apply(this, arguments);
 if(el('prodImage')){ el('prodImage').value = (p && p.image_url) || ''; el('prodName').dispatchEvent(new Event('input')); }
 return r;
 };
 var _sp = doSaveProduct;
 doSaveProduct = async function(){
 var id = el('prodId').value, name = el('prodName').value.trim(), url = ((el('prodImage') || {}).value || '').trim();
 var r = await _sp.apply(this, arguments);
 try{ if(name) await saveImg(id, name, url); }catch(e){ bpWarn(e); }
 return r;
 };

 /* anteprima foto nel menu a tendina del prodotto */
 var info = el('ddBaseIngredientsBar');
 if(info){
 var im = document.createElement('img'); im.id = 'bpDdImg'; im.alt = ''; im.className = 'hidden'; im.referrerPolicy = 'no-referrer';
 im.onerror = function(){ im.classList.add('hidden'); };
 info.parentNode.insertBefore(im, info);
 var _pd = onProductDropdownChange;
 onProductDropdownChange = function(){
 var r = _pd.apply(this, arguments);
 try{ var p = getSelectedDropdownProduct(); if(p && okUrl(p.image_url)){ im.src = p.image_url; im.classList.remove('hidden'); } else im.classList.add('hidden'); }catch(e){ bpWarn(e); }
 return r;
 };
 }

 /* tasto Indietro tra le tab: bottone flottante + tasto/gesto indietro del telefono */
 var hist = [], going = false;
 function curTab(){ var a = document.querySelector('.tabs button.active[data-tab]'); return a ? a.getAttribute('data-tab') : 'new'; }
 var fb = document.createElement('button'); fb.type = 'button'; fb.id = 'bpFab'; fb.className = 'bp-fab no-print hidden'; fb.textContent = '←'; fb.title = 'Indietro';
 function fab(){ var app = el('app'); fb.classList.toggle('hidden', !app || app.classList.contains('hidden') || (!hist.length && curTab() === 'orders' && !document.documentElement.classList.contains('p64-voice'))); }
 window.bpTabBack = function(){
 var __rt = document.documentElement; if(__rt.classList.contains('p64-voice')){ __rt.classList.remove('p64-voice'); return; } var t = hist.pop(); if(!t && curTab() !== 'orders') t = 'orders'; if(!t) return;
 going = true; try{ switchTab(t); }finally{ going = false; }
 try{ history.replaceState({bpTab: t}, ''); }catch(e){} fab();
 };
 fb.onclick = window.bpTabBack; window.bpTabHist = function(){ return hist.length; };
 try{ history.replaceState({bpTab: curTab()}, ''); }catch(e){}
 if(typeof bpAddTabLayer === 'function') bpAddTabLayer(60, function(name, next){
 var from = curTab(), r = next(name);
 if(!going && from && from !== name){
 hist = hist.filter(function(h){ return h !== from && h !== name; }); if(from !== 'kitchen') hist.push(from); if(hist.length > 20) hist.shift(); /* b38.468: ogni tab una volta sola */
 try{ history.pushState({bpTab: name}, ''); }catch(e){}
 }
 fab(); return r;
 });
 else console.error('[bp] bpAddTabLayer mancante: cronologia tab (Indietro) non attiva');
 window.addEventListener('popstate', function(e){
 var t = e.state && e.state.bpTab; if(!t || t === curTab()) return;
 if(hist.length) hist.pop();
 going = true; try{ switchTab(t); }finally{ going = false; } fab();
 });
 bpSlow2(function(){ if(!document.hidden||!(window.BP_PERF&&BP_PERF.kitchen!==0)) fab(); }, 800);
 /* assistente (🤖) aperto sopra la lista prodotti: Indietro / tasto del telefono lo chiudono e tornano alla lista */
 var rt = document.documentElement, vopen = rt.classList.contains('p64-voice');
 new MutationObserver(function(){
 var o = rt.classList.contains('p64-voice');
 if(o && !vopen){ try{ history.pushState({bpVoice: 1}, ''); }catch(e){} }
 else if(!o && vopen && history.state && history.state.bpVoice){ window.__bpSkipToast = 1; setTimeout(function(){ window.__bpSkipToast = 0; }, 700); window.__bpSelfBack = 1; setTimeout(function(){ window.__bpSelfBack = 0; }, 1500); try{ history.back(); }catch(e){ window.__bpSelfBack = 0; } }
 vopen = o; fab();
 }).observe(rt, {attributes: true, attributeFilter: ['class']});
 window.addEventListener('popstate', function(){ if(rt.classList.contains('p64-voice')) rt.classList.remove('p64-voice'); });
})();}catch(e){ console.error('[bp] v66', e); }
