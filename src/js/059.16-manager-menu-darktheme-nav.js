/* ===== SOLO RESPONSABILE: modifica menu, prodotti, categorie, aggiunte ===== */
(function(){
 ['openProductModal','doSaveProduct','doDeleteProduct','openCategoryModal','doSaveCategory','bpBulk','bpXOpen'].forEach(function(n){
 var f=window[n];if(typeof f!=='function'||f.__mgr)return;
 var w=function(){if(BP_ROLE!=='manager'){alert('Solo il responsabile può modificare il menu e le aggiunte.');return;}return f.apply(this,arguments);};
 w.__mgr=1;window[n]=w;
 });
})();

/* ===== TEMA SCURO MODERNO (v2): copre tutte le schermate, i modali e gli stili inline ===== */
(function(){
 if(window.__bpTheme)return;window.__bpTheme=1;
 var OWN={'bp-dark-css':1,'bp-dark-inline':1,'bp-dark-base':1,'bpDarkModeStyles':1};
 function rgbOf(t){
 var m;
 if(t.charAt(0)==='#'){var h=t.slice(1);if(h.length<5)h=h.split('').map(function(c){return c+c;}).join('');return [parseInt(h.substr(0,2),16),parseInt(h.substr(2,2),16),parseInt(h.substr(4,2),16),h.length>=8?parseInt(h.substr(6,2),16)/255:1];}
 if(t==='white')return [255,255,255,1];
 m=t.match(/rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:\s*[,\/]\s*([\d.%]+))?/);
 if(m){var a=m[4]==null?1:(String(m[4]).indexOf('%')>0?parseFloat(m[4])/100:parseFloat(m[4]));return [+m[1],+m[2],+m[3],a];}
 return null;
 }
 function hslOf(r,g,b){r/=255;g/=255;b/=255;var mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,h=0,s=0,d=mx-mn;
 if(d){s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?((g-b)/d+(g<b?6:0)):mx===g?((b-r)/d+2):((r-g)/d+4);h*=60;}return [h,s,l];}
 function css(h,s,l,a){return (a<1?'hsla(':'hsl(')+Math.round(h)+','+Math.round(s*100)+'%,'+(l*100).toFixed(1)+'%'+(a<1?','+a.toFixed(2):'')+')';}
 function mapC(c,kind){
 var a=c[3],v=hslOf(c[0],c[1],c[2]),h=v[0],s=v[1],l=v[2],neu=s<.22;
 if(kind==='bg'){ if(l<.66||a<.3)return null;
 return neu?css(222,.26,Math.min(.12+(1-l),.4),a):css(h,Math.min(s,.55)*.8,Math.min(.15+(1-l)*1.1,.4),a);}
 if(kind==='bd'){ if(l<.6||a<.3)return null;
 return css(neu?222:h,neu?.22:Math.min(s,.5)*.7,Math.min(.2+(1-l)*.9,.42),a);}
 if(l>.62||a<.3)return null;
 return neu?css(222,.2,Math.min(.95,.97-l*.72),a):css(h,Math.min(s,.85)*.9,Math.max(.64,.86-l*.7),a);
 }
 var TOK=/#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3,4}\b|rgba?\([^)]*\)|\bwhite\b/g;
 function mapV(val,kind){var ch=false;var out=val.replace(TOK,function(t){var c=rgbOf(t);if(!c)return t;var m=mapC(c,kind);if(m){ch=true;return m;}return t;});return ch?out:null;}
 /* ---- 1) fogli di stile (anche quelli iniettati via JS) ---- */
 var PR=[['background-color','bg'],['background-image','bg'],['color','fg'],['border-top-color','bd'],['border-right-color','bd'],['border-bottom-color','bd'],['border-left-color','bd'],['outline-color','bd']];
 function splitSel(s){var o=[],d=0,cur='';for(var i=0;i<s.length;i++){var ch=s[i];if(ch==='('||ch==='[')d++;if(ch===')'||ch===']')d--;if(ch===','&&!d){o.push(cur);cur='';}else cur+=ch;}o.push(cur);return o;}
 function pre(s){s=s.trim();
 if(!s||/dark-mode|bp-dark|\.rc-|receipt|^:root|^\*/.test(s))return null;
 if(/^body(?![\w-])/.test(s))return s==='body'?null:s.replace(/^body/,'body.dark-mode');
 if(/^html/.test(s)){return /\sbody(?![\w-])/.test(s)?s.replace(/\sbody(?![\w-])/,' body.dark-mode'):null;}
 return 'body.dark-mode '+s;}
 function walk(rules,out){
 for(var i=0;i<rules.length;i++){var r=rules[i];
 if(r.type===1){var ds=[];PR.forEach(function(p){var v=r.style.getPropertyValue(p[0]);if(!v)return;var m=mapV(v,p[1]);if(m)ds.push(p[0]+':'+m+'!important');});
 if(!ds.length)continue;var ss=splitSel(r.selectorText).map(pre).filter(Boolean);if(ss.length)out.push(ss.join(',')+'{'+ds.join(';')+'}');}
 else if(r.type===4){var mt=r.media.mediaText;if(/print/.test(mt))continue;var inn=[];walk(r.cssRules,inn);if(inn.length)out.push('@media '+mt+'{'+inn.join('')+'}');}
 else if(r.type===12){walk(r.cssRules,out);}
 }}
 function buildSheets(){
 var out=[];
 for(var i=0;i<document.styleSheets.length;i++){var sh=document.styleSheets[i],n=sh.ownerNode;
 if(n&&n.id&&OWN[n.id])continue;var rl;try{rl=sh.cssRules;}catch(e){continue;}
 if(sh.media&&/print/.test(sh.media.mediaText))continue;walk(rl,out);}
 var st=document.getElementById('bp-dark-css');if(!st){st=document.createElement('style');st.id='bp-dark-css';document.head.appendChild(st);}
 st.textContent=out.join('\n');
 var base=document.getElementById('bp-dark-base');if(base)document.head.appendChild(base);
 }
 /* ---- 2) stili inline (statici e creati da JS) ---- */
 var seen=new Set(),inl=null,RXI=/(^|;|\s)(background-color|background|color|border-color|border(?:-top|-right|-bottom|-left)?)\s*:\s*([^;]+)/gi;
 function q(s){return s.replace(/\\/g,'\\\\').replace(/"/g,'\\"');}
 function scanEl(e){
 var st=e.getAttribute&&e.getAttribute('style');if(!st||seen.has(st))return;seen.add(st);
 var m,add='';RXI.lastIndex=0;
 while((m=RXI.exec(st))){
 var prop=m[2].toLowerCase(),val=m[3].trim(),kind=prop==='color'?'fg':(prop.indexOf('border')===0?'bd':'bg'),mv=mapV(val,kind);if(!mv)continue;
 var start=m.index+m[1].length,end=m.index+m[0].length,needle=st.slice(start,end).replace(/\s+$/,''),semi=st.charAt(end)===';',n=q(needle),S=[];
 if(prop==='color'){ if(semi){S.push('[style^="'+n+';"]','[style*=";'+n+';"]','[style*=" '+n+';"]');}else{S.push('[style$=" '+n+'"]','[style$=";'+n+'"]','[style="'+n+'"]');} }
 else S.push(semi?'[style*="'+n+';"]':'[style$="'+n+'"]');
 add+='body.dark-mode '+S.join(',body.dark-mode ')+'{'+prop+':'+mv+'!important}\n';
 }
 if(add)inl.appendChild(document.createTextNode(add));
 }
 function scanTree(root){if(root.nodeType!==1)return;scanEl(root);var l=root.querySelectorAll?root.querySelectorAll('[style]'):[];for(var i=0;i<l.length;i++)scanEl(l[i]);}
 var mo=null,hmo=null,qd=[],raf=0,ht=0;
 function flush(){raf=0;var a=qd;qd=[];a.forEach(scanTree);}
 function startObs(){
 if(!inl){inl=document.createElement('style');inl.id='bp-dark-inline';document.head.appendChild(inl);}
 scanTree(document.body);
 if(!mo){mo=new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='attributes')qd.push(m.target);else m.addedNodes.forEach(function(n){if(n.nodeType===1)qd.push(n);});});if(!raf)raf=requestAnimationFrame(flush);});}
 mo.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['style']});
 if(!hmo){hmo=new MutationObserver(function(ms){
 if(ms.every(function(m){var t=m.target.nodeType===1?m.target:m.target.parentNode;return t&&t.id&&OWN[t.id];}))return;
 clearTimeout(ht);ht=setTimeout(buildSheets,250);});}
 hmo.observe(document.head,{childList:true,subtree:true,characterData:true});
 }
 function stopObs(){if(mo)mo.disconnect();if(hmo)hmo.disconnect();}
 /* ---- 3) rifiniture moderne ---- */
 var base=document.createElement('style');base.id='bp-dark-base';
 base.textContent=[
 'html.bp-dark{color-scheme:dark}',
 '.bp-theme-btn{border-radius:99px!important;width:2.7em;min-height:2.7em!important;padding:0!important;font-size:1.15em!important;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto}',
 '#bpHdrR{display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
 'body.bp-fade,body.bp-fade *{transition:background-color .25s,color .25s,border-color .25s!important}',
 'body.dark-mode{background:#0b1220!important;color:#e6eaf2!important}',
 'body.dark-mode header{background:rgba(15,23,42,.85)!important;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-bottom:1px solid #1f2a40!important}',
 'body.dark-mode :is(.panel,.modal,.pk-sheet,.order,.menu-admin-row,.bpx-sec){box-shadow:0 10px 32px rgba(0,0,0,.38)!important}',
 'body.dark-mode .modal-backdrop,body.dark-mode .pk{background:rgba(3,7,18,.74)!important}',
 'html body.dark-mode :is(input:not([type=checkbox]):not([type=radio]):not([type=range]),select,textarea){background-color:#0d1526!important;color:#e6eaf2!important;border-color:#2a3a57!important}',
 'body.dark-mode :is(input,select,textarea):focus{border-color:#5b8def!important;box-shadow:0 0 0 3px rgba(91,141,239,.28)!important;outline:0}',
 'body.dark-mode ::placeholder{color:#64748b!important;opacity:1}',
 'body.dark-mode option,body.dark-mode optgroup{background:#0d1526;color:#e6eaf2}',
 'body.dark-mode a{color:#8ab4ff}',
 'body.dark-mode hr{border-color:#243049}',
 'body.dark-mode ::selection{background:rgba(91,141,239,.45)}',
 'body.dark-mode .muted{color:#93a3bb!important}',
 'body.dark-mode :is(button.secondary,.btn-sm.secondary){background:#1b2740!important;color:#dbe4f3!important;border:1px solid #2a3a57!important}',
 'body.dark-mode button:disabled{opacity:.45}',
 'body.dark-mode .tabs button:not(.active){background:#131c2e!important;color:#c7d2e4!important;border-color:#24324d!important}',
 'body.dark-mode .tabs button.active{box-shadow:0 6px 18px rgba(180,35,24,.45)}',
 'body.dark-mode :is(.receipt-card,#receiptContainer .receipt-card){background:#fff!important;color:#111!important}',
 'body.dark-mode ::-webkit-scrollbar{width:10px;height:10px}body.dark-mode ::-webkit-scrollbar-thumb{background:#2a3a57;border-radius:8px}body.dark-mode ::-webkit-scrollbar-track{background:transparent}'
 ].join('\n');
 document.head.appendChild(base);
 /* ---- 4) interruttore ---- */
 function syncBtns(on){
 var b=document.getElementById('bpThemeBtn');if(b){b.textContent=on?'☀️ Giorno':'🌙 Notte';b.title=on?'Passa alla modalità giorno':'Passa alla modalità notte';}
 var o=document.getElementById('darkToggleBtn');if(o){o.innerHTML=on?'☀️ Modalità giorno':'🌙 Modalità notte';o.style.background=on?'#1b2740':'';o.style.color=on?'#dbe4f3':'';}
 var m=document.querySelector('meta[name=theme-color]');if(m)m.setAttribute('content',on?'#0b1220':'#b42318');
 }
 function apply(on,persist){
 document.body.classList.add('bp-fade');setTimeout(function(){document.body.classList.remove('bp-fade');},350);
 document.body.classList.toggle('dark-mode',on);document.documentElement.classList.toggle('bp-dark',on);
 if(persist){try{localStorage.setItem('bp_dark_mode',on?'1':'0');}catch(e){}}
 if(on){buildSheets();startObs();}else stopObs();
 syncBtns(on);
 }
 window.toggleDarkMode=function(force){apply(typeof force==='boolean'?force:!document.body.classList.contains('dark-mode'),true);};
 function mount(){
 var h=document.querySelector('header');if(!h||document.getElementById('bpThemeBtn'))return;
 var w=document.createElement('div');w.id='bpHdrR';var ub=document.getElementById('userBar');
 h.appendChild(w);if(ub)w.appendChild(ub);
 var b=document.createElement('button');b.type='button';b.id='bpThemeBtn';b.className='secondary bp-theme-btn';b.onclick=function(){window.toggleDarkMode();};w.appendChild(b);
 syncBtns(document.body.classList.contains('dark-mode'));
 }
 mount(); document.addEventListener('DOMContentLoaded', function(){ try{ mount(); }catch(e){} }); /* b38.156 */
 var on0=false;try{on0=localStorage.getItem('bp_dark_mode')==='1';}catch(e){}
 if(on0)apply(true,false);else syncBtns(false);
 window.addEventListener('load',function(){if(document.body.classList.contains('dark-mode'))buildSheets();});
})();

/* --- ui34-js --- */

/* ===================== UI v34 · behaviour layer ===================== */
(function(){
 if(window.__bpUI34) return; window.__bpUI34 = 1;
 var $ = function(s, r){ return (r || document).querySelector(s); };
 var $$ = function(s, r){ return [].slice.call((r || document).querySelectorAll(s)); };
 function safe(f){ try{ f(); }catch(e){ console.warn('[ui34]', e); } }
 function ico(sel, html, title){ $$(sel).forEach(function(b){ b.innerHTML = html; if(title) b.title = title; }); }
 function vib(){ try{ if(navigator.vibrate) navigator.vibrate(12); }catch(e){} }

 /* ---------- 1) NAVIGAZIONE A ICONE ---------- */
 var NAV = [['new','🛒','Nuovo'],['orders','📋','Ordini'],['kitchen','<img class="bp-chef" alt="" src="'+BP_IMG.chef+'">','Cucina'],['pizzaiolo','<img class="bp-chef" alt="" src="'+BP_IMG.pizzaiolo+'">','Pizzaiolo'],['plan','🧭','Piano'],['turni','🤝','Consegne'],['cassa','💰','Cassa'],['menu','🍕','Menu'],['all','🕒','Storico'],['credit','💳','Da pagare'],['drivers','🛵','Autisti'],['calls','📞','Chiamate'],['purchases','🧾','Acquisti'],['inventory','📦','Scorte'],['loyalty','📒','Rubrica'],['analytics','📊','Report'],['settings','⚙️','Impostazioni']];
 var PRIMARY = {'new':1,'orders':1,'kitchen':1,'pizzaiolo':1,'plan':1};
 var nav = document.createElement('nav'); nav.id = 'bpNav'; nav.className = 'no-print hidden';
 var more = document.createElement('div'); more.id = 'bpMore'; more.className = 'hidden no-print';
 document.body.appendChild(nav); document.body.appendChild(more);
 function num(sel){ var e = $(sel); var n = e ? parseInt(e.textContent, 10) : 0; return isNaN(n) ? 0 : n; }
 function cnt(f, fb){ try{ if(window[f]) return window[f](); }catch(e){ console.warn('[ui34] ' + f, e); } return fb; }
 function badge(t){ if(t === 'plan'){ var __pd = cnt('bpPlanDue', 0); return [__pd, __pd > 0 ? 1 : 0]; } if(t === 'orders') return [num('#openCountBadge'), 0]; if(t === 'kitchen') return [cnt('bpKPending', num('#kitchenCountBadge')), 0]; if(t === 'pizzaiolo') return [cnt('bpPzPending', 0), 0]; if(t === 'inventory') return [num('#invAlertBadge'), 1]; if(t === 'calls') return [num('#callsMissBadge'), 1]; return [0, 0]; }
 function item(n, on, sec, bg){
 var b = bg ? '<span class="bpn-b' + (bg[1] ? ' warn' : '') + '">' + bg[0] + '</span>' : '';
 return '<button type="button" class="bpn-item' + (on ? ' on' : '') + (sec ? ' sec' : '') + '" data-go="' + n[0] + '" title="' + n[2] + '"><span class="i">' + n[1] + '</span><span class="l">' + n[2] + '</span>' + b + '</button>';
 }
 var navSig = '';
 /* b38.571: ارتفاع الشريط اللي فوق بيتقاس لما يتغيّر بس (كان مع كل تغيير في التابات) */
 var hRO = null, hNew = true, hAt = 0; function hdrDue(h){ if(!hRO && window.ResizeObserver){ hRO = new ResizeObserver(function(){ hNew = true; }); hRO.observe(h); } if(hNew || Date.now() - hAt > 5000){ hNew = false; hAt = Date.now(); return true; } return !hRO; }
 function syncNav(){
 var app = $('#app'), vis = app && !app.classList.contains('hidden');
 nav.classList.toggle('hidden', !vis);
 if(!vis){ more.classList.add('hidden'); return; }
 var h = $('header'); if(h && hdrDue(h)){ var v = Math.max(0, Math.round(h.getBoundingClientRect().bottom)) + 'px'; if(document.documentElement.style.getPropertyValue('--bp-hdr') !== v) document.documentElement.style.setProperty('--bp-hdr', v); }
 var act = $('.tabs [data-tab].active'), cur = act ? act.getAttribute('data-tab') : 'new';
 var main = '', sheet = '', secCount = 0, secActive = false, __A = {};
 NAV.forEach(function(n){
 var b = $('.tabs [data-tab="' + n[0] + '"]'); if(!b || b.classList.contains('hidden')) return;
 var bd = badge(n[0]); bd = bd[0] > 0 ? bd : null;
 var on = cur === n[0], sec = !PRIMARY[n[0]];
 main += item(n, on, sec, bd);
 if(sec){ secCount++; if(on) secActive = true; __A[n[0]] = [on, bd, n[2]]; sheet += item(n, on, false, bd); }
 });
 if(window.bpMoreHtml) sheet = window.bpMoreHtml(__A); else sheet = '<div class="sheet">' + sheet + '</div>'; /* b38.514 */
 var moreBtn = '<button type="button" class="bpn-more' + (secActive ? ' on' : '') + '" data-more="1" title="Altro"><span class="i">☰</span><span class="l">Altro</span></button>';
 var sig = main + moreBtn + secCount + sheet;
 if(sig === navSig) return;
 try{ if(navSig){ var __p=navSig, __q=sig, __x=0; while(__x<__p.length && __p.charCodeAt(__x)===__q.charCodeAt(__x)) __x++;
  var __t=function(t){ return t.slice(Math.max(0,__x-30),__x+50).replace(/<span class="i">.*?<\/span>/g,'').replace(/<[^>]+>/g,'|').replace(/\|+/g,'|'); };
  window.__bpNavWhy='nav@'+Math.round(performance.now())+' '+__t(__p)+' → '+__t(__q); } }catch(e){}
 navSig = sig;
 nav.classList.toggle('nosec', !secCount);
 nav.innerHTML = main + moreBtn;
 more.innerHTML = sheet;
 }
 nav.onclick = function(e){
 window.__bpNavTapAt = Date.now();
 var g = e.target.closest('[data-go]'); if(g){ safe(function(){ var t = g.getAttribute('data-go'); if(t === 'pizzaiolo' && window.bpOpenPizzaioloScreen) window.bpOpenPizzaioloScreen(); else switchTab(t); }); return; }
 if(e.target.closest('[data-more]')) more.classList.toggle('hidden');
 };
 more.onclick = function(e){
 window.__bpNavTapAt = Date.now();
 var g = e.target.closest('[data-go]');
 if(g){ more.classList.add('hidden'); safe(function(){ var t = g.getAttribute('data-go'); if(t === 'pizzaiolo' && window.bpOpenPizzaioloScreen) window.bpOpenPizzaioloScreen(); else switchTab(t); }); }
 else if(e.target === more) more.classList.add('hidden');
 };
 /* b38.265: lo scroll in cima solo se cambia davvero scheda (o si tocca la barra in basso): prima OGNI switchTab('new') richiamato da un tocco sul menu riportava la pagina in cima (iPhone: «salta su» dopo ogni tocco) */
 var lastTabName = null;
 if(typeof bpAddTabLayer === 'function') bpAddTabLayer(20, function(name, next){ var r = next(name); safe(syncNav); try{ if(name !== lastTabName || Date.now() - (window.__bpNavTapAt || 0) < 900) window.scrollTo({top: 0}); }catch(e){} lastTabName = name; return r; });
 else console.error('[bp] bpAddTabLayer mancante: barra nav (syncNav) non attiva');
 /* b38.165: mentre si scorre i contatori della barra aspettano (li ricalcolava su tutti gli ordini ogni 600ms) */
 var navScAt = 0; document.addEventListener('scroll', function(){ navScAt = Date.now(); }, {passive: true, capture: true});
 bpEvery(function(){ if(Date.now() - navScAt > 700) safe(syncNav); }, 600);
 try{ if(localStorage.getItem('bp_nav_obs')!=='0'){ var __ap=document.getElementById('app'); if(__ap){ new MutationObserver(function(){ safe(syncNav); }).observe(__ap,{attributes:true,attributeFilter:['class']}); } document.addEventListener('DOMContentLoaded',function(){ safe(syncNav); }); var __tb=document.querySelector('.tabs'); if(__tb){ new MutationObserver(function(){ safe(syncNav); }).observe(__tb,{childList:true,subtree:true,attributes:true,attributeFilter:['class']}); } } }catch(e){} /* b38.157: الشريط السفلي يظهر مع #app مش بعده بدورة المؤقت · b38.158: وكمان لما تتضاف/تتخبّى تابات (Piano وChiamate) */

 /* ---------- 2) TITOLI E PULSANTI A ICONE ---------- */
 function retitle(){
 var T = {'#ordersTab .topline h1':'📋 Ordini','#menuTab .topline h1':'🍕 Menu','#allTab .topline h1':'🕒 Storico','#inventoryTab .topline h1':'📦 Scorte','#loyaltyTab .topline h1':'👑 Clienti','#analyticsTab .topline h1':'📊 Report','#newTab .grid>section.panel:nth-child(2) .topline h2':'🧾 Ordine'};
 Object.keys(T).forEach(function(s){ var e = $(s); if(e) e.innerHTML = T[s]; });
 ico('#sortTimeBtn', '⏰ Consegna'); ico('#sortCreatedBtn', '🆕 Inserito');
 ico('button[onclick*="selectReadyDeliveries"]', '🛵 Giro', 'Seleziona consegne');
 ico('#ordersTab button[onclick="loadOrders()"],#allTab button[onclick="loadOrders()"]', '🔄', 'Aggiorna');
 ico('#menuTab button[onclick="loadMenu()"]', '🔄', 'Ricarica');
 ico('#menuTab button[onclick*="bpXOpen"]', '➕ Extra'); ico('#menuTab button[onclick*="openCategoryModal"]', '📁 Categoria'); ico('#menuTab button[onclick*="openProductModal(null)"]', '＋ Prodotto');
 ico('button[onclick*="openGoogleMapsMultiRoute"]', '🗺️ Maps'); ico('button[onclick*="markRouteInConsegna"]', '🛵 Parti'); ico('button[onclick*="clearRouteSelection"]', '✖', 'Svuota giro');
 ico('#urgencyRadarBanner .orange', '🔥 Urgenti'); ico('#urgencyRadarBanner .secondary', 'Tutti');
 ico('#bp22WaRouteBtn', '📲 Rider'); ico('#bp22CompleteRouteBtn', '🏁 Fine');
 ico('button[onclick*="openInventoryModal"]', '＋ Articolo'); ico('button[onclick*="loadInventoryData"]', '🔄');
 ico('button[onclick*="loadLoyaltyData"]', '🔄'); ico('button[onclick*="rpPrint"]', '🖨️', 'Stampa'); ico('button[onclick*="rpCsv"]', '⬇️', 'CSV'); ico('button[onclick*="loadAnalyticsData"]', '🔄');
 ico('button[onclick*="clearCustomerFields"]', '🧹', 'Pulisci campi');
 var vb = $('#rdAccVoice .rd-acc-t b'); if(vb) vb.textContent = 'Ordine rapido 🎙️ 📷 📝';
 var cs = $('#bpAccCart > summary > span:first-child'); if(cs) cs.textContent = '🛒 Carrello';
 var cu = $('#rdAccCust'); if(cu && cu.getAttribute('data-ui34') == null){ cu.setAttribute('data-ui34', '1'); try{ if(localStorage.getItem('bp_acc_rdAccCust') == null) cu.open = true; }catch(e){} }
 var ub = $('#userBar'), ap = $('#autoPrintToggleBtn');
 if(ub && ap && ap.parentNode !== ub){ ub.insertBefore(ap, $('#userEmail')); ap.title = 'Stampa automatica'; }
 if(ub){ var t = {'#soundToggleBtn':'Audio','#pkExitBtn':'Esci dal programma'}; Object.keys(t).forEach(function(s){ var b = $(s, ub); if(b) b.title = t[s]; }); var lo = $('button[onclick*="doLogout"]', ub); if(lo) lo.title = 'Cambia utente'; }
 }
 [0, 700, 2000, 4500].forEach(function(ms){ setTimeout(function(){ safe(retitle); }, ms); });

 /* ---------- 3) GRIGLIA PRODOTTI ---------- */
 var M = {cat: '__top', q: '', rec: null, pop: null, sig: ''};
 function menu(){ return typeof getActiveMenu === 'function' ? getActiveMenu() : []; }
 function catsList(){ var c = []; menu().forEach(function(p){ var k = p.category || 'Menu'; if(c.indexOf(k) < 0) c.push(k); }); return c.sort(function(a, b){ return window.bpCatCmp ? window.bpCatCmp(a, b) : (catRank(a) - catRank(b) || a.localeCompare(b, 'it')); }); }
 function topList(){
 var m = menu(), by = {}, out = [], seen = {}, freq = {};
 m.forEach(function(p){ by[p.name.toLowerCase().trim()] = p; });
 /* b38.160: لو أصناف الأوردرات لسه ما وصلتش، نستخدم آخر ترتيب «Top» محفوظ بدل ما الشبكة تتبدّل لما توصل */
 var __tc = false; try{ __tc = localStorage.getItem('bp_top_cache') !== '0'; }catch(e){}
 try{
  if(__tc && !(typeof itemsByOrder !== 'undefined' && itemsByOrder && itemsByOrder.size > 0)){
   var __ids = JSON.parse(localStorage.getItem('bp_top_ids') || '[]'), __by = {}; m.forEach(function(p){ __by[String(p.id)] = p; });
   var __c = []; (Array.isArray(__ids) ? __ids : []).forEach(function(id){ if(__by[String(id)] && __c.indexOf(__by[String(id)]) < 0) __c.push(__by[String(id)]); });
   if(__c.length >= 6) return __c.slice(0, 30);
  }
 }catch(e){}
 try{
  var os = (orders || []).slice().sort(function(a, b){ return new Date(b.created_at) - new Date(a.created_at); });
  for(var i = 0; i < os.length && out.length < 30; i++){
   var its = itemsByOrder.get(os[i].id) || [];
   for(var j = 0; j < its.length && out.length < 30; j++){
    var n = splitProductAndMods(its[j].product_name).baseName.toLowerCase().trim(), p = by[n];
    freq[n] = (freq[n] || 0) + Number(its[j].quantity || 1);
    if(p && !seen[p.id]){ seen[p.id] = 1; out.push(p); }
   }
  }
 }catch(e){}
 if(out.length < 30) m.filter(function(p){ return !seen[p.id]; }).sort(function(a, b){ return (freq[b.name.toLowerCase()] || 0) - (freq[a.name.toLowerCase()] || 0); }).slice(0, 30 - out.length).forEach(function(p){ out.push(p); });
 try{ if(__tc && typeof itemsByOrder !== 'undefined' && itemsByOrder && itemsByOrder.size > 0 && out.length >= 6) localStorage.setItem('bp_top_ids', JSON.stringify(out.map(function(p){ return p.id; }))); }catch(e){}
 return out;
 }
 function bpPrepRow(p){ try{ var a = (window.bpPreFo ? bpPreFo.badge(p) : '') + (window.bpPB ? bpPB.badge(p) : ''); return a ? '<div class="bp-prep' + (a.split('<span class="pp-t">').length > 2 ? ' two' : '') + '">' + a + '</div>' : ''; }catch(e){ return ''; } }
 function tile(p){
  var __h = tile0(p); if(!bpmMenuIntent(p)) return __h;
  return __h.split('<b>' + esc(p.name) + '</b>').join('<b>🍟🥤 Menu ' + esc(p.name) + '</b>').split('<i>' + euro(p.price_normal) + '</i>').join('<i>' + euro(Number(p.price_normal) + 3) + '</i>');
 }
 function bpBgPre(p){ try{ return window.bpTileBg ? window.bpTileBg(p) : ''; }catch(e){ return ''; } }
 function bpCcAttr(c){ try{ if(localStorage.getItem('bp_cc_inline')==='0') return ''; var v=window.bpCatColor&&window.bpCatColor(c); return v?' style="--cc:'+v+'"':''; }catch(e){ return ''; } }
 function tile0(p){
 var n = qtyInCart(p), maxi = p.price_maxi != null && Number(p.price_maxi) > 0, id = String(p.id);
 return '<div class="bpm-tile' + (window.bpTileBg && localStorage.getItem('bp_bg_inline') !== '0' ? ' pa' : '') + (n ? ' has' : '') + (M.pop === id ? ' pop' : '') + '" data-id="' + esc(id) + '" data-cat="' + esc(p.category || 'Menu') + '"' + bpCcAttr(p.category || 'Menu') + ' title="' + esc(parseIngredients(p.description).join(', ')) + '">' +
 bpBgPre(p) +
 (n ? '<span class="bpm-n">' + n + '</span>' : '') +
 '<span class="bpm-grip" title="Trascina · اسحب">⠿</span>' +
 '<button type="button" class="bpm-main" data-a="Normale"><b>' + esc(p.name) + '</b><small class="bpm-desc">' + esc(parseIngredients(p.description).join(' · ')) + '</small><i>' + euro(p.price_normal) + '</i></button>' +
 bpPrepRow(p) + '<div class="bpm-act">' + (n ? '<button type="button" data-m title="Togli uno">−</button>' : '') + (maxi ? '<button type="button" data-a="Maxi" title="Maxi">XL<small>' + euro(p.price_maxi) + '</small></button>' : '') + (/pizz/i.test(p.category || '') ? '<button type="button" data-bb title="Baby · stesso prezzo">👶<small>Baby</small></button>' : '') + (/pizz/i.test(p.category || '') ? '<button type="button" data-mn title="Menu +3 € · patatine + bibita">🍟<small>+3</small></button>' : '') + '<button type="button" data-c title="Personalizza">⚙️</button></div></div>';
 }
  /* ricerca live: 1) nomi dei prodotti (pizze, panini...) 2) in fondo i prodotti che contengono l'ingrediente digitato 3) il resto */
  function bpNameHit(p, q){
   var kc = ssKC(p), qn = ingNorm(q);
   if(qn.length >= 2 && kc.nameTxt.indexOf(qn) >= 0) return true;
   var toks = arTok(String(q).toLowerCase()).filter(function(w){ return w && w !== "\u0648" && SS_SKIPW[w] !== 1 && AR_NUM[w] == null && !/^\d+$/.test(w); });
   if(!toks.length) return false;
   return toks.every(function(w){
    var raw = AR_RX.test(w) ? "" : ingNorm(w), s = tokSkel(w);
    if(raw.length >= 2 && kc.nameTxt.indexOf(raw) >= 0) return true;
    return !!(s && (raw.length >= 4 || !raw) && ssBest(s, kc.n, 2.6) > 0);
   });
  }
  var bpLsCache = {sig: '', q: '', out: null};
  function bpmMenuIntent(p){ try{ if(!M.q) return false; var s = window.bpMenuSplit(M.q); if(!s.menu) return false; if(/^men[uù]\b/i.test(p.name)) return false; return /pizz/i.test(p.category || ''); }catch(e){ return false; } }
  function bpLiveSearch(all, q){
   var __mi = window.bpMenuSplit(q);
   if(__mi.menu){ var __a = bpLiveSearch0(all, q); if(__a.length && /^menu\b/i.test(__a[0].name)) return __a; var __b = bpLiveSearch0(all, __mi.q), __t = __b.length ? window.bpMenuTwin(all, __b[0]) : null; return __t ? [__t].concat(__b.filter(function(x){ return x !== __t && x !== __b[0]; })) : __b; }
   return bpLiveSearch0(all, q);
  }
  function bpLiveSearch0(all, q){
   var sg = all.length + '|' + all.map(function(p){ return p.id + p.name + (p.description || ''); }).join('~');
   if(bpLsCache.out && bpLsCache.q === q && bpLsCache.sig === sg) return bpLsCache.out;
   var seen = {}, nm = [], ing = [], rest = [];
   try{ nm = ssNameMatch(all, q, false) || []; if(!nm.length) nm = ssNameMatch(all, q, true) || []; }catch(e){ nm = []; }
   nm.forEach(function(p){ seen[p.id] = 1; });
   all.forEach(function(p){ if(seen[p.id]) return; var h = false; try{ h = bpNameHit(p, q); }catch(e){ h = false; } if(h){ nm.push(p); seen[p.id] = 1; } });
   var rs = []; try{ rs = ssSearchBase(all, q) || []; }catch(e){ rs = []; }
   var pos = {}; rs.forEach(function(p, i){ pos[p.id] = i; });
   all.forEach(function(p){
    if(seen[p.id]) return;
    var hit = false;
    try{ hit = parseIngredients(p.description || '').some(function(g){ return ssIngQMatch(g, q); }); }catch(e){ hit = false; }
    if(hit){ ing.push(p); seen[p.id] = 1; }
   });
   ing.sort(function(x, y){ var i = pos[x.id] == null ? 1e9 : pos[x.id], j = pos[y.id] == null ? 1e9 : pos[y.id]; return i - j; });
   rs.forEach(function(p){ if(!seen[p.id]){ seen[p.id] = 1; rest.push(p); } });
   var out = nm.concat(ing, rest);
   bpLsCache = {sig: sg, q: q, out: out};
   return out;
  }
 function renderMenu(){
 if(M.drag) return;
 var box = $('#bpMenu'); if(!box) return;
 var all = menu(), cats = catsList();
 if(M.cat !== '__top' && M.cat !== '__all' && cats.indexOf(M.cat) < 0) M.cat = '__top';
 var chips = [['__top', '⭐', 'Top', Math.min(30, all.length)], ['__all', '🍽️', 'Tutti', all.length]].concat(cats.map(function(c){ return [c, catIcon(c), (window.bpCN ? window.bpCN(c) : c), all.filter(function(p){ return (p.category || 'Menu') === c; }).length]; }));
 $('#bpmCats').innerHTML = chips.map(function(c, ci){ return '<button type="button" class="bpm-chip' + (!M.q && M.cat === c[0] ? ' on' : '') + '" data-cat="' + esc(c[0]) + '"><span class="e">' + c[1] + '</span>' + (c[0] === '__top' ? '' : esc(c[2])) + '<i>' + c[3] + '</i></button>' + (ci === 1 ? '<button type="button" class="bpm-gchip" data-gusti="1" title="Pizza a gusti · Metà metà · بيتزا ميتا"><b>½</b><span class="e">🍕</span>Metà</button>' : ''); }).join('');
 /* b38.495: الواجهة الجديدة (406) هي اللي بترسم الأصناف. القديمة ما بتترسمش خالص (كانت بتتبني مخفية مع كل تغيير في السلة). الرجوع: bp_old_grid='1' */
 if(window.bpNuovo && localStorage.getItem('bp_old_grid') !== '1'){ var g0 = $('#bpmGrid'); if(g0 && g0.firstChild){ g0.innerHTML = ''; g0.__bpH = ''; } M.pop = null; M.sig = sigNow(); return; }
 var list;
 if(M.q) list = bpLiveSearch(all, M.q);
 else if(M.cat === '__top') list = topList();
 else if(M.cat === '__all') list = all;
 else list = all.filter(function(p){ return (p.category || 'Menu') === M.cat; });
 if(!M.q) list = applyOrder(list, M.cat);
 var g = $('#bpmGrid'), st = g.scrollTop;
 var __gh = list.length ? list.map(tile).join('') : '<div class="bpm-empty">🔎</div>';
 /* b38.157: نفس الـHTML بالظبط = ما نبدّلش البلاطات (كان بيتبنى 4 مرات أول ما التطبيق يفتح) */
 /* b38.164: لو الفرق في روابط الصور بس (صورة مرفوعة اتحمّلت من IndexedDB) نحدّث src في مكانه من غير ما نبدّل البلاطات */
 if(g.__bpH && g.firstChild && g.__bpH !== __gh && localStorage.getItem('bp_grid_same') !== '0' && localStorage.getItem('bp_src_inplace') !== '0'){
  try{
   var __ns = function(h){ return h.replace(/ src="[^"]*"/g, ' src=""'); };
   if(__ns(g.__bpH) === __ns(__gh)){
    var __im = g.querySelectorAll('.bpm-bg img.f'), __rs = [], __m, __re = /<img class="f"[^>]* src="([^"]*)"/g;
    while((__m = __re.exec(__gh))) __rs.push(__m[1]);
    if(__im.length === __rs.length && __rs.join('').indexOf('&') < 0){
     for(var __j = 0; __j < __im.length; __j++){ if(__im[__j].getAttribute('src') !== __rs[__j]) __im[__j].setAttribute('src', __rs[__j]); }
     g.__bpH = __gh; window.__bpGridWhy = 'grid@' + Math.round(performance.now()) + ' src-inplace'; g.scrollTop = st; M.pop = null; $('#bpmX').classList.toggle('hidden', !M.q); M.sig = sigNow(); return;
    }
   }
  }catch(e){}
 }
 if(!(g.__bpH === __gh && g.firstChild && localStorage.getItem('bp_grid_same') !== '0')){
 try{ if(g.__bpH){ /* b38.159: تشخيص: ليه الشبكة اتبنت تاني؟ (بيظهر في ?curtainlog) */
 var __r=/data-id="([^"]*)"/g, __o=g.__bpH.match(__r)||[], __n=__gh.match(__r)||[], __sa=String(M.sig).split('|'), __sb=sigNow().split('|'), __w='', __i;
 for(__i=0;__i<5;__i++){ if(__sa[__i]!==__sb[__i]) __w+='maocq'.charAt(__i); }
 var __k = __o.length!==__n.length ? 'count '+__o.length+'>'+__n.length : (__o.join()===__n.join() ? 'content' : 'order');
 window.__bpGridWhy='grid@'+Math.round(performance.now())+' '+__k+' sig:'+(__w||'-');
 if(__k==='content'){ var __a=g.__bpH, __b=__gh, __x=0; while(__x<__a.length && __a.charCodeAt(__x)===__b.charCodeAt(__x)) __x++;
  var __s=function(t){ return t.slice(Math.max(0,__x-12),__x+26).replace(/[\n\r]/g,' '); };
  window.__bpGridWhy2='Δ '+__s(__a)+' → '+__s(__b); } } }catch(e){}
 g.innerHTML = __gh; g.__bpH = __gh; }
 g.scrollTop = st; M.pop = null;
 $('#bpmX').classList.toggle('hidden', !M.q);
 M.sig = sigNow();
 }
 function sigNow(){ var s = ''; try{ s = menu().map(function(p){ return p.id + p.price_normal; }).join(',') + '|' + allMenu.length + '|' + itemsByOrder.size; }catch(e){} return s + '|' + M.cat + '|' + M.q; }
 var raf = 0; function sched(){ if(raf) return; raf = requestAnimationFrame(function(){ raf = 0; safe(renderMenu); }); }
 /* b38.10: ricerca a scatti brevi: mentre scrivi 180 ms, mentre cancelli 320 ms (prima ridisegnava tutta la griglia a ogni lettera) */
 var qTm = 0, qPend = null; function schedQ(v, ms){ qPend = v; clearTimeout(qTm); qTm = setTimeout(flushQ, ms); }
 function flushQ(){ clearTimeout(qTm); qTm = 0; if(qPend == null) return; var v = qPend; qPend = null; M.q = v; if(M.q && M.edit) setEdit(false); sched(); }
 function openCustom(id){
 ssOpen('menu'); ss.stack = ['cust']; ss.pid = id; selectProduct(id); ss.sec = null; ss.q = ''; ssBuild();
 }
 var _ssTo = ssTo; ssTo = function(i){ if(i < 0){ ssClose(); return; } return _ssTo.apply(this, arguments); };
 /* ---------- 3b) v76 · ترتيب البلاطات بالسحب والإفلات (محفوظ على الجهاز) ---------- */
 var ORD_KEY = 'bp_tile_order_v1';
 function ordLoad(){ try{ var o = JSON.parse(localStorage.getItem(ORD_KEY) || '{}'); return (o && typeof o === 'object') ? o : {}; }catch(e){ return {}; } }
 function bpIsMgr(){ try{ return BP_ROLE === 'manager'; }catch(e){ return false; } }
 window.bpTopList = topList;
 function applyOrder(list, key){
 return list; /* v81: الترتيب بقى من إعدادات المدير المتزامنة (sortMenu / C.prodOrder) */
 var arr = ordLoad()[key]; if(!arr || !arr.length) return list;
 var pos = {}; arr.forEach(function(id, i){ pos[String(id)] = i; });
 return list.map(function(p, i){ return {p: p, i: i}; }).sort(function(a, b){
 var x = pos[String(a.p.id)], y = pos[String(b.p.id)];
 if(x == null && y == null) return a.i - b.i;
 if(x == null) return 1; if(y == null) return -1; return x - y;
 }).map(function(o){ return o.p; });
 }
 function setEdit(on){
 M.edit = !!on;
 document.documentElement.classList.toggle('bp-sorting', M.edit);
 var b = $('#bpmSort'); if(b) b.classList.toggle('on', M.edit);
 var bar = $('#bpmSortBar'); if(bar) bar.classList.toggle('hidden', !M.edit);
 if(M.edit && M.q){ M.q = ''; var q = $('#bpmQ'); if(q) q.value = ''; renderMenu(); }
 }
 var P = null, D = null;
 function zEff(){ try{ return (window.bpZoom && window.bpZoom.supported) ? window.bpZoom.get() : 1; }catch(e){ return 1; } }
 function cancelPending(){ if(P && P.wait) clearTimeout(P.wait); P = null; }
 var TM = null; function stopTouch(e){ if(D && e.cancelable) e.preventDefault(); }
 function unbind(){ if(TM){ TM.removeEventListener('touchmove', stopTouch); TM = null; } document.removeEventListener('pointermove', onMove, true); document.removeEventListener('pointerup', onUp, true); document.removeEventListener('pointercancel', onUp, true); }
 function dragStart(p){
 var g = $('#bpmGrid'); if(!g || !p.t.isConnected) return;
 if(!bpIsMgr()) return;
 if(M.cat === '__top'){ try{ bpFlash('↕️ افتح قسم معين (مثلاً Pizze) لإعادة ترتيبه · Apri una categoria'); }catch(e){} return; }
 if(!M.edit) setEdit(true);
 var t = p.t, map = {}, arr = [];
 [].slice.call(g.querySelectorAll('.bpm-tile[data-id]')).forEach(function(n){ var id = n.getAttribute('data-id'); map[id] = n; arr.push(id); });
 var r = t.getBoundingClientRect(), z = zEff();
 var ghost = t.cloneNode(true); ghost.classList.remove('pop'); ghost.classList.add('bp-ghost');
 ghost.style.width = (r.width / z) + 'px'; ghost.style.height = (r.height / z) + 'px';
 ghost.style.left = (r.left / z) + 'px'; ghost.style.top = (r.top / z) + 'px';
 var layer = $('#bpDragLayer');
 if(!layer){ layer = document.createElement('div'); layer.id = 'bpDragLayer'; ($('#newTab') || document.body).appendChild(layer); }
 layer.innerHTML = ''; layer.appendChild(ghost);
 t.classList.add('bp-src');
 D = {t: t, id: t.getAttribute('data-id'), arr: arr, start: arr.slice(), map: map, ghost: ghost, offX: p.x - r.left, offY: p.y - r.top, x: p.x, y: p.y, z: z, g: g, raf: 0};
 M.drag = true; vib(); autoScroll();
 }
 function dragMove(){
 var d = D; if(!d) return;
 d.ghost.style.left = ((d.x - d.offX) / d.z) + 'px'; d.ghost.style.top = ((d.y - d.offY) / d.z) + 'px';
 var el = document.elementFromPoint(d.x, d.y), h = (el && el.closest) ? el.closest('.bpm-tile') : null;
 if(h && h !== d.t && h.parentNode === d.g && h.getAttribute('data-cat') === d.t.getAttribute('data-cat')){
 var ti = d.arr.indexOf(h.getAttribute('data-id')), di = d.arr.indexOf(d.id);
 if(ti > -1 && di > -1 && ti !== di){
 d.arr.splice(di, 1); d.arr.splice(ti, 0, d.id);
 d.arr.forEach(function(id, i){ if(d.map[id]) d.map[id].style.order = i; });
 }
 }
 }
 function autoScroll(){
 var d = D; if(!d) return;
 var r = d.g.getBoundingClientRect(), edge = 56, v = 0;
 if(d.y < r.top + edge) v = -Math.ceil((r.top + edge - d.y) / 4);
 else if(d.y > r.bottom - edge) v = Math.ceil((d.y - (r.bottom - edge)) / 4);
 if(v){ d.g.scrollTop += Math.max(-24, Math.min(24, v)); dragMove(); }
 d.raf = requestAnimationFrame(autoScroll);
 }
 function saveProdOrder(d){
 var cat = d.t.getAttribute('data-cat');
 var ids = d.arr.filter(function(id){ return d.map[id] && d.map[id].getAttribute('data-cat') === cat; });
 var ok = !!(window.bpLayoutApi && window.bpLayoutApi.setProd(cat, ids));
 try{ bpFlash(ok ? (window.bpLayoutApi.status() === 'on' ? '☁️ تم حفظ الترتيب لكل الأجهزة · Ordine salvato per tutti' : '⚠️ اتحفظ على الجهاز ده بس (الجدول مش متوصل) · Solo su questo dispositivo') : '❌ الترتيب من حساب المدير فقط · Solo il responsabile', !ok); }catch(e){}
 }
 function dragEnd(){
 var d = D; if(!d) return; D = null;
 cancelAnimationFrame(d.raf);
 try{
 d.arr.forEach(function(id){ var n = d.map[id]; if(n){ n.style.order = ''; d.g.appendChild(n); } });
 d.t.classList.remove('bp-src');
 if(d.ghost.parentNode) d.ghost.parentNode.removeChild(d.ghost);
 if(d.arr.join('|') !== d.start.join('|')) saveProdOrder(d);
 }catch(e){ console.warn('[bp-sort]', e); }
 M.drag = false;
 }
 function begin(){ if(!P) return; var p = P; if(p.wait) clearTimeout(p.wait); P = null; dragStart(p); }
 function onDown(e){
 if(e.pointerType === 'mouse' && e.button !== 0) return;
 if(M.q || D || !bpIsMgr()) return;
 if(!M.edit) return; /* v118: il riordino si attiva solo dal pulsante ↕️ */
 var t = e.target.closest ? e.target.closest('.bpm-tile') : null; if(!t) return;
 var grip = !!e.target.closest('.bpm-grip'), touch = e.pointerType !== 'mouse';
 cancelPending();
 P = {t: t, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, touch: touch, wait: null};
 unbind();
 document.addEventListener('pointermove', onMove, true); document.addEventListener('pointerup', onUp, true); document.addEventListener('pointercancel', onUp, true);
 if(touch){ TM = t; TM.addEventListener('touchmove', stopTouch, {passive: false}); }
 if(grip){ e.preventDefault(); begin(); }
 else if(M.edit && !touch){ /* il mouse parte dopo 5px di movimento */ }
 else P.wait = setTimeout(begin, M.edit ? 200 : 550);
 }
 function onMove(e){
 if(D){ D.x = e.clientX; D.y = e.clientY; dragMove(); if(e.cancelable) e.preventDefault(); return; }
 if(!P) return;
 P.x = e.clientX; P.y = e.clientY;
 var dist = Math.hypot(P.x - P.x0, P.y - P.y0);
 if(!P.touch && M.edit && dist > 5){ begin(); return; }
 if(dist > 9) cancelPending();
 }
 function onUp(){ if(D) dragEnd(); cancelPending(); unbind(); }
 function initSortUI(){
 var g = $('#bpmGrid'); if(!g || g.__bpSort) return; g.__bpSort = 1;
 g.addEventListener('pointerdown', onDown);
 /* b38.106: niente touchmove bloccante sulla griglia: solo sulla piastrella, in modalita' riordino (onDown) */
 g.addEventListener('contextmenu', function(e){ if(M.edit || P || D) e.preventDefault(); });
 var sb = $('#bpmSort'); if(sb) sb.onclick = function(){ if(!bpIsMgr()) return; setEdit(!M.edit); vib(); };
 var dn = $('#bpmSortDone'); if(dn) dn.onclick = function(){ setEdit(false); };
 var rs = $('#bpmSortReset'); if(rs) rs.onclick = function(){ if(M.cat === '__top' || M.cat === '__all'){ try{ bpFlash('↕️ افتح قسم معين الأول · Apri una categoria'); }catch(e){} return; } if(window.bpLayoutApi) window.bpLayoutApi.resetProd(M.cat); };
 var ra = $('#bpmSortResetAll'); if(ra) ra.onclick = function(){ if(confirm('Ripristinare l\'ordine originale di tutte le categorie?\nإعادة الترتيب الأصلي لكل الأقسام؟')){ if(window.bpLayoutApi) window.bpLayoutApi.resetProd(null); } };
 var zm = $('#bpmZm'), zp = $('#bpmZp'), zv = $('#bpmZv');
 if(zm) zm.onclick = function(){ if(window.bpZoom) window.bpZoom.step(-1); };
 if(zp) zp.onclick = function(){ if(window.bpZoom) window.bpZoom.step(1); };
 if(zv) zv.onclick = function(){ if(window.bpZoom) window.bpZoom.reset(); };
 if(window.bpZoom) window.bpZoom.sync();
 }
 /* ---------- v110 · Quick Pad: كيبورد حروف باللمس + اقتراحات + كمية/XL ---------- */
 var PAD = {on: false, lang: 'it', qty: 1, xl: false, ck: '', cr: []}, PW = {sig: '', words: []};
 var PAD_L = {it: ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'], ar: ['ضصثقفغعهخحج', 'شسيبلاتنمكط', 'ئءؤرىةوزظدذ']};
 function padNorm(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
 function padRes(){ var k = M.q + '|' + M.sig; if(PAD.ck !== k){ PAD.ck = k; PAD.cr = M.q.trim() ? ssSearch(menu(), M.q.trim()) : topList(); } return PAD.cr; }
 function padNext(){
 if(PAD.lang !== 'it') return null;
 var m = menu(), sg = m.length + '|' + (m[0] && m[0].id);
 if(PW.sig !== sg){ var w = {}; m.forEach(function(p){ padNorm(p.name + ' ' + (p.description || '')).split(/[^a-z0-9]+/).forEach(function(x){ if(x.length > 1) w[x] = 1; }); }); PW.sig = sg; PW.words = Object.keys(w); }
 var t = padNorm(M.q).split(/\s+/).pop(); if(!t) return null;
 var n = {}, c = 0; PW.words.forEach(function(x){ if(x.length > t.length && x.indexOf(t) === 0){ n[x.charAt(t.length)] = 1; c++; } });
 return c ? n : null;
 }
 function padHl(n){ var q = M.q.trim(); if(!q) return esc(n); var i = padNorm(n).indexOf(padNorm(q)); return i < 0 ? esc(n) : esc(n.slice(0, i)) + '<mark>' + esc(n.slice(i, i + q.length)) + '</mark>' + esc(n.slice(i + q.length)); }
 function padDraw(){
 var pad = $('#bpmPad'), sg = $('#bpmSug'); if(!pad || !sg || !PAD.on) return;
 var q = M.q.trim(), res = padRes().slice(0, q ? 6 : 9), nx = padNext();
 sg.innerHTML = res.length ? res.map(function(p, i){ var n = qtyInCart(p); return '<button type="button" class="bpk-s' + (i === 0 && q ? ' best' : '') + '" data-id="' + esc(String(p.id)) + '"><b>' + padHl(p.name) + '</b><i>' + euro(p.price_normal) + (n ? ' · 🛒' + n : '') + '</i></button>'; }).join('') : '<span class="bpk-none">🔎 ✗</span>';
 $$('#bpmPad [data-k]').forEach(function(b){ var k = b.getAttribute('data-k'); b.classList.toggle('dim', !!nx && k !== ' ' && !nx[k]); });
 $$('#bpmPad [data-q]').forEach(function(b){ b.classList.toggle('on', Number(b.getAttribute('data-q')) === PAD.qty && PAD.qty > 1); });
 var x = $('#bpmPad [data-xl]'); if(x) x.classList.toggle('on', PAD.xl);
 }
 function padKeys(){
 var h = '<div id="bpmSug" class="bpk-sug"></div><div class="bpk-r bpk-n">';
 for(var i = 1; i <= 9; i++) h += '<button type="button" data-q="' + i + '">×' + i + '</button>';
 h += '<button type="button" data-xl>XL</button></div>';
 PAD_L[PAD.lang].forEach(function(r, ri){ h += '<div class="bpk-r">' + r.split('').map(function(c){ return '<button type="button" data-k="' + c + '">' + c + '</button>'; }).join('') + (ri === 2 ? '<button type="button" data-bs class="fn">⌫</button>' : '') + '</div>'; });
 return h + '<div class="bpk-r"><button type="button" data-lang class="fn">' + (PAD.lang === 'it' ? 'عربي' : 'ABC') + '</button><button type="button" data-clr class="fn">🧹</button><button type="button" data-k=" " class="sp">␣</button><button type="button" data-add class="ok">✓ +</button></div>';
 }
 function padSet(v, del){ v = String(v).replace(/^\s+/, '').replace(/\s{2,}/g, ' '); M.q = v; var i = $('#bpmQ'); if(i) i.value = v; if(M.edit) setEdit(false); safe(padDraw); if(!v){ qPend = null; clearTimeout(qTm); renderMenu(); return; } qPend = v; clearTimeout(qTm); qTm = setTimeout(function(){ qTm = 0; qPend = null; sched(); }, del ? 320 : 180); } /* b38.10 */
 function padAdd(p){
 var n = PAD.qty, sz = (PAD.xl && p.price_maxi != null && Number(p.price_maxi) > 0) ? 'Maxi' : 'Normale';
 for(var i = 0; i < n; i++) addQuick(p, sz);
 if(sz === 'Normale' && bpmMenuIntent(p) && window.bpToggleMenu){ var mk3 = p.id + '-Normale-base'; for(var j3 = 0; j3 < n; j3++){ var ci3 = cart.get(mk3); if(ci3 && !ci3.menu) window.bpToggleMenu(mk3); } }
 PAD.qty = 1; PAD.xl = false; try{ bpFlash('✅ ' + n + '× ' + p.name + (sz === 'Maxi' ? ' XL' : '')); }catch(e){}
 padSet('');
 }
 function padToggle(on){
 PAD.on = on; try{ localStorage.setItem('bp_pad_on', on ? '1' : '0'); }catch(e){}
 var pad = $('#bpmPad'), q = $('#bpmQ'), b = $('#bpmPadBtn');
 if(pad) pad.classList.toggle('bpk-off', !on); if(q) q.setAttribute('inputmode', on ? 'none' : 'search'); if(b) b.classList.toggle('on', on);
 padDraw();
 }
 function padInit(){
 var box = $('#bpMenu'), lab = $('#bpMenu .bpm-search'); if(!box || !lab || $('#bpmPad')) return;
 var pad = document.createElement('div'); pad.id = 'bpmPad'; pad.innerHTML = padKeys(); box.appendChild(pad);
 var b = document.createElement('button'); b.type = 'button'; b.id = 'bpmPadBtn'; b.className = 'bpm-x'; b.title = 'Tastiera rapida · كيبورد سريع'; b.textContent = '⌨️'; lab.appendChild(b);
 b.onclick = function(e){ e.preventDefault(); var nv = !PAD.on; try{ localStorage.setItem('bp_pad_user', nv ? '1' : '0'); }catch(er){} padToggle(nv); };
 pad.addEventListener('pointerdown', function(e){
  var b = e.target.closest('button'); if(!b) return; e.preventDefault(); vib();
  var id = b.getAttribute('data-id');
  if(id != null){ var p = menu().filter(function(x){ return String(x.id) === id; })[0]; if(p) padAdd(p); return; }
  if(b.hasAttribute('data-k')) padSet(M.q + b.getAttribute('data-k'));
  else if(b.hasAttribute('data-bs')) padSet(M.q.slice(0, -1), true);
  else if(b.hasAttribute('data-clr')){ PAD.qty = 1; PAD.xl = false; padSet(''); }
  else if(b.hasAttribute('data-q')){ var n = Number(b.getAttribute('data-q')); PAD.qty = PAD.qty === n ? 1 : n; padDraw(); }
  else if(b.hasAttribute('data-xl')){ PAD.xl = !PAD.xl; padDraw(); }
  else if(b.hasAttribute('data-lang')){ PAD.lang = PAD.lang === 'it' ? 'ar' : 'it'; pad.innerHTML = padKeys(); padDraw(); }
  else if(b.hasAttribute('data-add')){ var t = M.q.trim() && padRes()[0]; if(t) padAdd(t); else { try{ bpFlash('❌ اكتب حروف الأول · Scrivi prima', true); }catch(e){} } }
 });
 $('#bpmQ').addEventListener('keydown', function(e){ if(e.key === 'Enter'){ flushQ(); var t = M.q.trim() && padRes()[0]; if(t){ e.preventDefault(); padAdd(t); } } });
 var st = null; try{ st = localStorage.getItem('bp_pad_user'); }catch(e){}
 padToggle(st === '1');
 }
 var _rm0 = renderMenu; renderMenu = function(){ var r = _rm0.apply(this, arguments); safe(padDraw); return r; };
 function buildMenu(){
 var panel = $('#newTab .grid > section.panel'); if(!panel || $('#bpMenu')) return !!$('#bpMenu');
 var box = document.createElement('div'); box.id = 'bpMenu';
 box.innerHTML = '<div class="bpm-top"><label class="bpm-search"><span>🔍</span><input id="bpmQ" type="search" placeholder="Cerca · ابحث" autocomplete="off"><button type="button" id="bpmX" class="bpm-x hidden">✕</button></label><button type="button" id="bpmMic" class="bpm-ib" title="Cerca a voce">🎤</button><button type="button" id="bpmLang" class="bpm-ib" title="IT / عربي">🌐</button><button type="button" id="bpmSort" class="bpm-ib" title="Riordina piastrelle · ترتيب البلاطات">↕️</button><span class="bpm-zoom"><button type="button" id="bpmZm" title="Riduci · تصغير">−</button><b id="bpmZv" title="Reset 70%">70%</b><button type="button" id="bpmZp" title="Ingrandisci · تكبير">+</button></span></div><div id="bpmCats" class="bpm-cats"></div><div id="bpmSortBar" class="bpm-sortbar hidden"><span>↕️ اسحب البلاطات من ⠿ داخل نفس القسم · بيتطبق على كل الأجهزة · Trascina ⠿ (per tutti i dispositivi)</span><button type="button" id="bpmSortReset">↺ القسم</button><button type="button" id="bpmSortResetAll">↺ الكل</button><button type="button" id="bpmSortDone">✔ تم</button></div><div id="bpmGrid" class="bpm-grid"></div>';
 var anchor = $('#bpAccProd'); if(anchor && anchor.parentNode === panel) panel.insertBefore(box, anchor); else panel.appendChild(box);
 $('#bpmQ').oninput = function(e){ var v = this.value.trim(), del = !!(e && /^delete/.test(e.inputType || '')); if(!v){ qPend = v; flushQ(); return; } schedQ(v, del ? 320 : 180); };
 $('#bpmX').onclick = function(){ qPend = null; clearTimeout(qTm); M.q = ''; $('#bpmQ').value = ''; renderMenu(); };
 
 $('#bpmLang').onclick = function(){ safe(function(){ bpVoiceToggle(); bpFlash('🎤 ' + (bpVoiceLang() === 'ar-EG' ? 'العربية' : 'Italiano')); }); };
 $('#bpmMic').onclick = function(){
 var b = this; if(M.rec){ M.manual = true; try{ M.rec.stop(); }catch(e){} return; }
 M.manual = false;
 /* b38.215 · خيارين تجريبيين من «🎙️ Funzioni vocali» (ضغطة طويلة على 🎤): micQuick = سكوتة 1 ثانية بدل 1,7 قبل ما يقرا الأوردر؛
    micCont = بعد القراءة الميكروفون يفضل يسمع لوحده لحد ما تلمس 🎤 تاني. الاتنين مقفولين افتراضيًا. التايمينج بيتسجّل في لوج الصوت (entries[].mic). */
 var quick = false, cont = false; try{ quick = !!(window.bpFeat && window.bpFeat('micQuick')); cont = !!(window.bpFeat && window.bpFeat('micCont')); }catch(e){}
 var pause = quick || (window.bpLiveMic && bpLiveMic.on() && bpLiveMic.can()) ? 1000 : 1700, mode = (cont ? 'cont' : 'std') + (quick ? '+q' : ''), t0 = Date.now(), nChunk = 0, lastEnd = 0, quickFails = 0, lastHeard = Date.now();
 /* b38.10: il testo appare subito mentre parli (senza ridisegnare il menu a ogni parola); l'ordine si legge una volta sola,
    dopo la pausa di silenzio o quando tocchi di nuovo 🎤, cosi' «una margherita … una diavola … due coche» resta una frase sola */
 var one = function(){
 var vDone = false, last = '', lastAt = 0, tS = Date.now(), gap = lastEnd ? (tS - lastEnd) : 0;
 var run = function(){
 if(vDone) return; vDone = true; var t = String(last || '').trim(); if(!t) return;
 var now = Date.now();
 /* b38.309: la stessa frase letta due volte di fila entro 20 s (rumore / eco / riavvio) = ignorata, cosi' non nascono ordini doppi */
 var tk = t.toLowerCase().replace(/[^a-z0-9à-ù ]/g, '').replace(/\s+/g, ' ');
 if(window.__bpMicLast && window.__bpMicLast.k === tk && now - window.__bpMicLast.at < 20000){ try{ bpFlash('🎤 ↩︎ ' + (bpVoiceLang() === 'ar-EG' ? 'نفس الجملة اتجاهلت' : 'Frase già letta')); }catch(e){} return; }
 window.__bpMicLast = {k: tk, at: now};
 nChunk++; lastHeard = now;
 try{ window.__bpMicStat = {m: mode, pause: pause, lat: lastAt ? now - lastAt : null, gap: gap, n: nChunk, at: now - t0}; }catch(e){}
 var md;
 try{ md = bpVoiceSmartFinal(t); } finally{ window.__bpMicStat = null; }
 try{ if(window.bpVoiceLogMic) window.bpVoiceLogMic({proc: Date.now() - now}); }catch(e){}
 if(md !== 'search'){ M.q = ''; $('#bpmQ').value = ''; renderMenu(); return; }
 M.q = t; $('#bpmQ').value = t; renderMenu();
 };
 M.rec = pkListen(function(t, fin){
 last = String(t || '').trim(); lastAt = Date.now(); var q = $('#bpmQ'); if(q) q.value = last; try{ bpLive.ghost(last); }catch(e){}
 }, function(on){ if(!on) try{ bpLive.ghost(''); }catch(e){}
 b.classList.toggle('on', on || (cont && !M.manual));
 if(!on){
  M.rec = null; var had = !!String(last || '').trim(); run(); lastEnd = Date.now();
  if(cont && !M.manual){
   if(!had && Date.now() - tS < 800){ quickFails++; } else quickFails = 0;
   if(quickFails >= 2 || Date.now() - lastHeard > 20000 || document.hidden || !document.getElementById('bpmMic')){ b.classList.remove('on'); try{ bpFlash('🎤 OFF'); }catch(e){} return; } /* مفيش كلام لدقيقة أو الميكروفون بيفشل: نقفل */
   setTimeout(function(){ if(!M.rec && !M.manual) one(); }, 120);
  }
 }
 }, {silence: pause});
 };
 one();
 };
 $('#bpmCats').onclick = function(e){ if(e.target.closest('[data-gusti]')){ safe(function(){ bp36.openGusti(); }); return; } var c = e.target.closest('[data-cat]'); if(!c) return; M.cat = c.getAttribute('data-cat'); M.q = ''; $('#bpmQ').value = ''; renderMenu(); };
 $('#bpmGrid').onclick = function(e){
 if(M.edit || M.drag) return;
 var t = e.target.closest('.bpm-tile'); if(!t) return;
 var id = t.getAttribute('data-id'), p = menu().filter(function(x){ return String(x.id) === id; })[0]; if(!p) return;
 if(e.target.closest('[data-bb]')){ M.pop = id; vib(); try{ bpSsAddItem({p: p, size: 'Normale', qty: 1, rem: [], add: [], menu: false, baby: true}); renderCart(); }catch(er){ console.warn('[bp] baby', er); } return; }
 if(e.target.closest('[data-mn]')){ M.pop = id; vib(); var mk = p.id + '-Normale-base', mex = cart.get(mk); addQuick(p, 'Normale'); if(!(mex && mex.menu) && window.bpToggleMenu) window.bpToggleMenu(mk); return; }
 var a = e.target.closest('[data-a]'); if(a && a.getAttribute('data-a') === 'Normale' && bpmMenuIntent(p)){ M.pop = id; vib(); var mk2 = p.id + '-Normale-base', mex2 = cart.get(mk2); addQuick(p, 'Normale'); if(!(mex2 && mex2.menu) && window.bpToggleMenu) window.bpToggleMenu(mk2); return; }
 var a = e.target.closest('[data-a]'); if(a){ M.pop = id; vib(); addQuick(p, a.getAttribute('data-a')); return; }
 if(e.target.closest('[data-m]')){ minusQuick(p); return; }
 if(e.target.closest('[data-c]')) openCustom(id); else {
 /* Fast order: tap body of tile -> Normale directly */
 M.pop = id; vib(); addQuick(p, 'Normale');
 }
 };
 initSortUI(); safe(padInit);
 renderMenu(); return true;
 }
 window.__bpMenuRender = function(){ safe(function(){ if($('#bpMenu')) renderMenu(); }); }; /* b38.161: يتنادى لما لون/خلفية البلاطة يتعرّفوا */
 bpCartAfter(function(){  sched(); });
 bpEvery(function(){ safe(function(){ if(!$('#bpMenu')) buildMenu(); else if(M.sig !== sigNow()) renderMenu(); }); }, 900);
 safe(buildMenu);

 /* ---------- 4) SCHEDA ORDINE: tipo, pagamento, orario ---------- */
 function buildOrderCard(){
 var panels = $$('#newTab .grid > section.panel'), p = panels[1]; if(!p || $('#bpOrder')) return !!$('#bpOrder');
 var tl = $('.topline', p); if(!tl) return false;
 var c = document.createElement('div'); c.id = 'bpOrder';
 c.innerHTML = '<div class="bpo-seg type-seg" data-sel="type"><button type="button" data-v="Consegna"><span class="uxi uxi-dom">'+window.UXI.dom+'</span><b>Domicilio</b></button><button type="button" data-v="Asporto"><span class="uxi uxi-rit">'+window.UXI.rit+'</span><b>Ritiro</b></button><button type="button" data-v="Tavolo"><span class="uxi uxi-tav">'+window.UXI.tav+'</span><b>Tavolo</b></button></div>' +
 '<div class="bpo-seg four" data-sel="payment"><button type="button" data-v="Contanti"><span class="uxi uxi-cash">'+window.UXI.cash+'</span><b>Contanti</b></button><button type="button" data-v="Carta"><span class="uxi uxi-card">'+window.UXI.card+'</span><b>Carta</b></button><button type="button" data-v="Altro"><span class="uxi uxi-app">'+window.UXI.app+'</span><b>App</b></button><button type="button" data-v="Da pagare"><span class="uxi uxi-due">'+window.UXI.due+'</span><b>Da pagare</b></button></div>' +
 '<button type="button" id="bpoTime" class="bpo-time"></button><div id="bpoPills"></div>';
 tl.after(c);
 c.onclick = function(e){
 var b = e.target.closest('[data-v]');
 if(b){ var s = $('#' + b.parentNode.getAttribute('data-sel')); if(s){ s.value = b.getAttribute('data-v'); s.dispatchEvent(new Event('change', {bubbles: true})); vib(); syncOrder(); } return; }
 if(e.target.closest('#bpoTime')) safe(function(){ openTimePicker(); });
 };
 syncOrder(); return true;
 }
 function syncOrder(){
 var c = $('#bpOrder'); if(!c) return;
 $$('.bpo-seg', c).forEach(function(seg){ var s = $('#' + seg.getAttribute('data-sel')); if(!s) return; $$('button', seg).forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-v') === s.value); }); });
 var t = 'Prima possibile'; try{ t = getSelectedDeliveryTime(); }catch(e){}
 var asap = t === 'Prima possibile', tb = $('#bpoTime');
 var html = '<span class="e">' + (asap ? '⚡' : '⏰') + '</span><b>' + (asap ? 'Subito' : t) + '</b><small>✏️</small>';
 if(tb && tb.innerHTML !== html) tb.innerHTML = html;
 var pills = $('#bp27TimePills'), host = $('#bpoPills'); if(pills && host && pills.parentNode !== host) host.appendChild(pills);
 }
 bpEvery(function(){ safe(function(){ if(!$('#bpOrder')) buildOrderCard(); else syncOrder(); }); }, 500);
 safe(buildOrderCard);

 /* ---------- 5) CARTE ORDINE PULITE ---------- */
 var BTN = [['[data-modifica]','✏️','Modifica'],['[data-riordina]','🔁','Copia ordine'],['[data-dettagli]','🧾','Comanda / Stampa'],['[data-paga]','💰','Pagato'],['[data-paga-pos]','💳','Paga col POS'],['.bp-hist-btn','🕘','Storia'],['.bp22-wa-cust','💬','WhatsApp']];
 function decorateCards(root){
 $$('.order', root).forEach(function(card){
 var rb = $('.order-right', card);
 if(rb){
 var row = $('.bpi-row', rb);
 BTN.forEach(function(d){
 var b = $(d[0], card); if(!b || b.classList.contains('bpi')) return;
 if(!row){ row = document.createElement('div'); row.className = 'bpi-row'; rb.appendChild(row); }
 b.classList.add('bpi'); if(d[0] !== '[data-paga]' && d[0] !== '[data-paga-pos]'){ b.title = d[2]; b.innerHTML = d[1]; } row.appendChild(b);
 if(b.parentNode && b.parentNode !== row){ row.appendChild(b); }
 });
 $$('.gi-chip', card).forEach(function(ch){ if(!row){ row = document.createElement('div'); row.className = 'bpi-row'; rb.appendChild(row); } row.appendChild(ch); });
 $$('div', rb).forEach(function(d){ if(!d.classList.contains('bpi-row') && !d.children.length) d.remove(); });
 var rt = $('.route-select-btn', rb); if(rt && /Includi/.test(rt.textContent)) rt.innerHTML = '🛵 ＋ Giro';
 }
 var sb = $('.status-bar', card);
 if(sb && !sb.closest('details.bp-state')){
 var d = document.createElement('details'); d.className = 'bp-state';
 var s = document.createElement('summary'); var __cp = card.querySelector('h3 .pill[class*="st-"]'); s.textContent = '🔁 Stato' + (__cp ? ': ' + __cp.textContent.trim() : '');
 sb.parentNode.insertBefore(d, sb); d.appendChild(s); d.appendChild(sb);
 }
 });
 }
 ['openOrders', 'allOrders'].forEach(function(id){
 var box = document.getElementById(id); if(!box) return;
 new MutationObserver(function(){ safe(function(){ decorateCards(box); }); }).observe(box, {childList: true});
 safe(function(){ decorateCards(box); });
 });
})();

/* --- ui35-js --- */

