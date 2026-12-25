/* ===== v53: link tracking ordine per il cliente (richiede 01_tracking.sql + track.html) ===== */
function bpTableNo(o){
 if(!o) return '';
 var v=o.table_no||o.table_number||o.tavolo||'';
 if(!v){ var m=String((o.notes||'')+' '+(o.address||'')+' '+(o.order_type||'')).match(/tavolo\s*(?:n[°o.]?\s*)?(\d{1,3})/i); if(m) v=m[1]; }
 return v?String(v):'';
}
function isPrivateUrl(u){
 return /^(file:|https?:\/\/(localhost\b|127\.|0\.0\.0\.0|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|[^\/:]*\.local\b))/i.test(String(u||''));
}
function trackingBase(){
 var b = String(window.__bpPublicBase||'').replace(/\s+/g,'').split(/[?#]/)[0].replace(/[^\/]*\.html?$/i,'');
 if(b) return b.replace(/\/?$/, '/');
 return location.href.split('#')[0].split('?')[0].replace(/[^\/]*$/, '');
}
function trackingUrl(o){
 if(!o || !o.track_token) return '';
 return trackingBase() + 'track.html?t=' + encodeURIComponent(o.track_token);
}
function waPhone(raw){
 var d = String(raw||'').replace(/[^\d+]/g,'');
 if(d.startsWith('+')) return d.slice(1);
 if(d.startsWith('00')) return d.slice(2);
 if(d.startsWith('39') && d.length>=11) return d;
 return '39' + d.replace(/^0+(?=3)/,'');
}
async function sendTrackingLink(o){
 if(window.bpAug) return bpAug.sendOrder(o); /* b38.469: un solo messaggio con prodotti, prezzi, totale e link */
 if(!o.track_token){
 let r = await sb.from('orders').select('track_token').eq('id', o.id).maybeSingle();
 if(r.data && r.data.track_token) o.track_token = r.data.track_token;
 }
 var url = trackingUrl(o);
 if(!url){ alert('Manca la colonna track_token.\nEsegui 01_tracking.sql in Supabase → SQL Editor, poi riprova.'); return; }
 if(isPrivateUrl(url)){ alert('Il link punta a un indirizzo locale (' + url.split('/track.html')[0] + ') e il cliente non potrebbe aprirlo.\n\nIl Responsabile deve impostare l\'indirizzo pubblico di track.html in ⚙️ Automazioni → Indirizzo pubblico.'); return; }
 var name = String(o.customer_name||'').split(' ')[0];
 var msg = 'Ciao' + (name?' '+name:'') + '! 🍕 Segui il tuo ordine #' + o.id + ' da '+bpBrandName()+' qui: ' + url + '\n\n📍 Apri il link e tocca «Sono qui»: così il fattorino trova la tua porta esatta.';
 window.open('https://wa.me/' + waPhone(o.phone) + '?text=' + encodeURIComponent(msg), '_blank');
}

async function _updateOrderStatusCore(orderId,newStatus){
 let target=orders.find(x=>x.id===orderId);
 let oldStatus=target?target.status:'Nuovo';
 if(target){target.status=newStatus;renderOrders();}
 let tblClean = (newStatus==='Completato'||newStatus==='Annullato') ? null : undefined;
 let updateObj = {status:newStatus};
 if(tblClean!==undefined) updateObj.table_no = tblClean;
 /* b38.505: خلص وهو كاش أو كارت ومش متعلّم «مدفوع» = ده وقت الدفع. رجع من «خلص» = يتمسح */
 try{ let pk=target?bpPayKind(target.payment_method):'', pd=target&&BP_PAID_RE.test(String(target.notes||'')); if(target&&!pd&&(pk==='cash'||pk==='card')){ let was=normStatus(oldStatus)==='Completato'; if(newStatus==='Completato'&&!was) updateObj.paid_at=bpPayAt(); else if(was&&newStatus!=='Completato') updateObj.paid_at=null; } }catch(e){ bpWarn(e); }
 let {data:errorData,error}=await sb.from('orders').update(updateObj).eq('id',orderId).select();
 if(error){
 if(target)target.status=oldStatus;
 renderOrders();
 alert('Errore aggiornamento stato su Supabase:\n'+error.message);
 }else{
 await loadOrders();
 }
}

/* b22: updateOrderStatus = punto d'ingresso + livelli ordinati (bpAddStatusLayer: 10 offline, 20 WhatsApp, 30 pizzaiolo) sopra bpUpdateOrderStatusBase.
   Un livello e' async function(id, st, next): chiama `await next()` (una sola volta) per passare al livello piu' interno, oppure ritorna senza chiamarlo.
   Esecuzione dal valore `at` piu' alto (esterno) al piu' basso, poi la base. bpStatusRun(below, id, st) esegue solo i livelli con at < below
   (serve al pizzaiolo: setStatus salta il proprio livello, come prima). */
var bpStatusLayers = [];
function bpAddStatusLayer(at, fn){
 var i = 0; while(i < bpStatusLayers.length && bpStatusLayers[i].at <= at) i++;
 bpStatusLayers.splice(i, 0, {at: at, fn: fn});
}
function bpStatusRun(below, id, st){
 var ls = [];
 for(var i = bpStatusLayers.length - 1; i >= 0; i--){ if(bpStatusLayers[i].at < below) ls.push(bpStatusLayers[i]); }
 var k = 0;
 function next(){
  if(k < ls.length){ var l = ls[k++]; return l.fn(id, st, next); }
  return bpUpdateOrderStatusBase(id, st);
 }
 return next();
}
/* b38.40: prima di «Completato» conferma rapida di come ha pagato (Contanti / Carta). Livello 25: vale anche dai tasti cucina (setStatus parte da 30). */
function bpAskPayment(o){
 return new Promise(function(done){
  var old = document.getElementById('bpPayAsk'); if(old) old.__close(null);
  var cur = bpPayKind(o.payment_method), L = function(it, ar){ try{ return bpL(it, ar); }catch(e){ return it; } };
  var w = document.createElement('div'); w.id = 'bpPayAsk'; w.setAttribute('data-noar', '1');
  function btn(m, kind, ic){ return '<button type="button" data-m="' + m + '" class="m ' + kind + (cur === kind ? ' on' : '') + '"><b>' + ic + ' ' + (kind === 'card' ? L('CARTA', 'بطاقة') : L('CONTANTI', 'كاش')) + '</b><small>' + (cur === kind ? L('✓ registrato così', '✓ المتسجّل دلوقتي') : L('cambia', 'غيّر')) + '</small></button>'; }
  /* b38.515: الباقي في نفس الشاشة (حساب للعين بس، ما بيتحفظش) */
  function rest(){ var n = Number(bpNet(o)) || 0, l = [5, 10, 15, 20, 30, 40, 50, 100].filter(function(x){ return x > n + .001; }).slice(0, 4); return l.length && n > 0 ? '<div class="rs"><p><span>' + L('Ti dà / resto', 'هيديك / الباقي') + '</span><b dir="ltr"></b></p><div>' + l.map(function(x){ return '<button type="button" data-rs="' + x + '">' + x + ' €</button>'; }).join('') + '</div></div>' : ''; }
  w.innerHTML = '<div class="box"><div class="hd"><span>#' + esc(String(o.id)) + ' · ' + esc(o.customer_name || '') + '</span><strong>' + euro(bpNet(o)) + '</strong></div>' + (bpBn(o) ? '<div class="bn">🎫 ' + L('Buoni pasto già segnati: ', 'بونات متسجّلة: ') + '<bdi>' + bpBnTx(bpBn(o)) + '</bdi> · ' + L('qui sopra resta da pagare', 'اللي فوق ده الباقي بس') + '</div>' : '')
   + '<div class="cl">' + L('Scegliendo, l’ordine si CHIUDE: consegnato', 'لما تختار، الأوردر هيتقفل: اتسلّم') + '</div><div class="q">' + L('Come ha pagato?', 'الزبون دفع إزاي؟') + '</div><div class="r">' + btn('Contanti', 'cash', '💶') + btn('Carta', 'card', '💳') + '</div>' + (cur === 'cash' ? rest() : '') + (window.bpBuoni && !bpBn(o) ? '<button type="button" class="bnb" data-bn="1">🎫 ' + L('Buoni pasto', 'بونات أكل (Buoni pasto)') + '</button>' : '')
   + (normStatus(o.status) !== 'In consegna' && !BP_PAID_RE.test(String(o.notes || '')) ? '<button type="button" class="bnb" data-po="1">⏳ ' + L('Ha pagato, ma resta aperto', 'دفع، بس الأوردر يفضل مفتوح') + '</button>' : '')
   + '<button type="button" class="no">' + L('Annulla (non completare)', 'إلغاء (ما تقفلش الأوردر)') + '</button></div>';
  w.__close = function(v){ w.remove(); done(v); };
  var t0 = Date.now();
  w.addEventListener('click', function(e){
   e.stopPropagation();
   if(Date.now() - t0 < 300) return; /* il doppio tocco su «Completato» non sceglie da solo */
   var b = e.target.closest('button');
   if(b && b.hasAttribute('data-rs')){ w.querySelector('.rs p b').textContent = euro(Number(b.getAttribute('data-rs')) - bpNet(o)); [].forEach.call(w.querySelectorAll('.rs button'), function(x){ x.classList.toggle('on', x === b); }); return; }
   if(b && b.hasAttribute('data-po')){ b.disabled = true; Promise.resolve(bpTogglePaid(o, b)).then(function(){ w.__close(null); }); return; } /* b38.541 */
   if(b && b.hasAttribute('data-bn')){ bpBuoni.order(o, function(m){ w.__close(m); }); return; }
   if(b) w.__close(b.getAttribute('data-m')); else if(e.target === w) w.__close(null);
  });
  document.body.appendChild(w);
 });
}
bpAddStatusLayer(25, async function(id, st, next){
 if(st !== 'Completato') return next();
 if(window.bpPayConfirmed && window.bpPayConfirmed[String(id)]) return next(); /* b38.180: gia' confermato in «Rientro dal giro» */
 var role = ''; try{ role = BP_ROLE; }catch(e){}
 if(role === 'viewer' || role === 'pizzaiolo') return next();
 var same = function(x){ return String(x.id) === String(id); };
 var live = (orders || []).find(same), o = live || (window.__storList || []).find(same);
 var kind = o ? bpPayKind(o.payment_method) : '';
 if(!o || (kind !== 'cash' && kind !== 'card') || (bpBn(o) && !(bpNet(o) > 0)) || bpIsApp(o) || normStatus(o.status) === 'Completato') return next();
 var m = await bpAskPayment(o);
 if(!m){ renderOrders(); try{ window.__storReload && window.__storReload(); }catch(e){} return false; }
 if(bpPayKind(m) !== kind){
  try{
   var r = await sb.from('orders').update({payment_method: m}).eq('id', o.id).select('id');
   if(r.error) throw r.error;
   if(!r.data || !r.data.length) throw new Error('nessuna riga modificata');
  }catch(err){
   console.error('[bp] pagamento al completamento', err);
   alert('Pagamento non salvato: l\'ordine non è stato completato. Controlla la connessione e riprova.');
   renderOrders(); return false;
  }
  o.payment_method = m;
 }
 return next();
});
/* base = _updateOrderStatusCore + aggiornamento elenco Storico (ex patch v24-b) */
async function bpUpdateOrderStatusBase(id, st){
 await _updateOrderStatusCore(id, st);
 try{ if(window.__storReload) window.__storReload(); }catch(e){ bpWarn(e); }
}
async function updateOrderStatus(id, st){ return bpStatusRun(Infinity, id, st); }

/* ================= COSTRUZIONE RICEVUTA / COMANDA PROFESSIONALE v11 ================= */
/* b38.495: «ben cotta con poco pomodoro» + «Ben cotta» + «Poco pomodoro» = la stessa cosa scritta due volte: resta quella divisa */
function bpModsOnce(L){
 if(!L || L.length < 3) return L;
 const W = m => m.toLowerCase().replace(/^[+!\s-]+/, '').split(/[^a-zà-ù0-9]+/).filter(w => w && !/^(con|e|la|il|un|una|di)$/.test(w)), neg = m => /^-|^senza/i.test(m);
 return L.filter((m, i) => { const w = W(m); if(w.length < 3) return true; const o = L.map((x, j) => j !== i && neg(x) === neg(m) ? W(x) : []).filter(y => y.length && y.length < w.length && y.every(z => w.includes(z))); return !(o.length > 1 && w.every(z => o.some(y => y.includes(z)))); });
}
function splitProductAndMods(rawName){
 let str = String(rawName||'');
 let match = str.match(/^(.*?)\s*\((.*)\)$/);
 if(!match) return {baseName: str, mods: []};
 let baseName = match[1].trim();
 let modsRaw = match[2].split(',').map(x=>x.trim()).filter(Boolean);
 modsRaw = bpModsOnce(modsRaw);
 return {baseName, mods: modsRaw};
}

/* v52: riconoscimento tipo prodotto: usa sempre il nome ORIGINALE (anche se in ordine c'è il nome visualizzato) */
/* b38.39: indice «nome in minuscolo -> prodotto», rifatto se allMenu cambia (e comunque ogni 2 s) */
function bpMenuByName(){
 var m = (typeof allMenu !== 'undefined' && allMenu) || [], c = window.__bpMI, now = Date.now();
 if(c && c.src === m && c.len === m.length && now - c.at < 2000) return c.map;
 var map = new Map();
 for(var i = 0; i < m.length; i++){ var k = String(m[i].name).toLowerCase(); if(!map.has(k)) map.set(k, m[i]); }
 window.__bpMI = {src: m, len: m.length, at: now, map: map};
 return map;
}
function splitPMR(raw){ var r = raw; try{ if(window.bpON) r = window.bpON(raw); }catch(e){} return splitProductAndMods(r); }
/* b38.333: bibita del menu diversa da Coca («+ Sprite/Fanta/Coca Zero» nel nome: lo legge anche il magazzino) = riga piccola a parte, non tra i extra/note */
window.BP_DRINKS = 'coca zero|coca(?: ?cola)? grande[^+(),]*|monster[^+(),]*|estath[e\u00e8\u00e9][^+(),]*|fanta|sprite|(?:acqua|t[e\u00e8]|birra|succo|aranciata|chinotto|gassosa|lemonsoda|pepsi|red bull)(?![a-z\u00e0-\u00f9])[^+(),]*';
window.bpDrinkOf = function(mods){ var d = '', r = []; (mods || []).forEach(function(m){ var x = new RegExp('^\\+\\s*(' + BP_DRINKS + ')$', 'i').exec(String(m).trim()); if(x) d = x[1].trim().replace(/\b\w/g, function(c){ return c.toUpperCase(); }); else r.push(m); }); return {drink: d, mods: r}; };

/* v72: scontrino — ingredienti originali + senza + extra + note */
function bpRcNoteSet(){
 var o = {};
 ["ben cotta","doppia mozzarella","poco mozzarella"].forEach(function(n){ o[n] = 1; });
 try{ ["pizza","altro"].forEach(function(k){ bpNoteList(k).forEach(function(x){ o[ingNorm(x[0])] = 1; }); }); }catch(e){ bpWarn(e); }
 return o;
}
function bpRcFindProd(baseName){
 var n = String(baseName || "").replace(/^Menu\s+/i, "").trim().toLowerCase();
 try{ return bpMenuByName().get(n) || null; }catch(e){ return null; }
}
/* menu = (a) articolo con flag + Bibita + Patatine, oppure (b) prodotto-menu del listino (nome "Menu ..." o categoria Menu) */
function bpRcMenuKind(parsed){
 try{ if(typeof bpIsMenu === "function" && bpIsMenu(parsed)) return "flag"; }catch(e){}
 var nm = String((parsed && parsed.baseName) || "").trim();
 if(/^men[uù]\b/i.test(nm)) return "prod";
 try{ var low = nm.toLowerCase(), p = allMenu.find(function(x){ return String(x.name).toLowerCase() === low; }); if(p && /^\s*men[uù]/i.test(String(p.category || ""))) return "prod"; }catch(e){}
 return "";
}
window.bpMenuDrink = function(n){ var m = new RegExp('\\+\\s*(' + BP_DRINKS + ')(?=\\s*[,)+]|\\s*$)', 'i').exec(String(n || '')); return m ? m[1].replace(/\b\w/g, function(c){ return c.toUpperCase(); }) : ''; };
function bpRcModsHtml(parsed, isService, noBase){
  var settings = loadSettings();
  var ingMode = settings && settings.ui && settings.ui.ingredientsMode ? settings.ui.ingredientsMode : 'clean';
  var showIng = ingMode === 'full';

 var rem = [], add = [], notes = [], other = [], solo = false, drinkL = '', ns = bpRcNoteSet();
 var mk = isService ? "" : bpRcMenuKind(parsed), isMenu = mk === "flag"; /* solo col flag Bibita/Patatine non sono "extra" */
 parsed.mods.forEach(function(m){
 if(/^\+?\s*solo\b/i.test(m)){ solo = true; return; }
 if(/^senza\b/i.test(m)) rem.push(m.replace(/^senza\s+/i, "").trim());
 else if(m.charAt(0) === "+"){ var n = m.replace(/^\+\s*/, "").trim(); if(isMenu && /^(bibita|patatine)$/i.test(n)) return; if(mk && new RegExp('^(' + BP_DRINKS + ')$', 'i').test(n)){ drinkL = bpDrinkOf(['+ ' + n]).drink; return; } (ns[ingNorm(n)] ? notes : add).push(n); }
 else other.push(m);
 });
 if(!solo && !isService){ try{ solo = bpSoloOf(parsed); }catch(e){ bpWarn(e); } }
 var soloKeep = [], soloKeepN = []; if(solo){ try{ soloKeep = bpSoloKeepOf(parsed) || []; soloKeepN = soloKeep.map(ingNorm); }catch(e){ bpWarn(e); } }
 function row(cls, lbl, txt){ return '<div class="rc-ing-row ' + cls + '">' + (lbl ? '<span class="rc-ing-lbl">' + lbl + '</span>' : '') + '<span class="rc-ing-txt">' + txt + '</span></div>'; }
 var up = function(a){ return a.map(function(x){ return esc(x.toUpperCase()); }).join(' <i>•</i> '); };
 var h = "", prod = isService ? null : bpRcFindProd(parsed.baseName);
 var base = (!noBase && prod && !(typeof bpGustiInfo === "function" && bpGustiInfo(parsed.baseName))) ? ingUnique(parseIngredients(prod.description)) : [];
 var isPizza = false; try{ isPizza = !!prod && getProductKind(prod) === "pizza"; }catch(e){}
 var ICO = {"mozzarella":"🧀","pomodoro":"🍅","pomodori":"🍅","salsa di pomodoro":"🍅","passata di pomodoro":"🍅"};
 var rn = rem.map(ingNorm), baseN = base.map(ingNorm);
 var cells = [];
 function bpMkCell(b){ var off = rn.indexOf(ingNorm(b)) >= 0; return off ? '<s class="rc-ing-x">' + esc(b) + '</s>' : '<span>' + esc(b) + '</span>'; }
 if(isPizza){
 var LS = bpLogoSplit(base);
 [[LS.t, "🍅"], [LS.m, "🧀"]].forEach(function(x){
 if(x[0] < 0) return;
 var off = rn.indexOf(ingNorm(base[x[0]])) >= 0;
 cells.push('<span class="rc-ing-ico' + (off ? ' x' : '') + '" title="' + esc(base[x[0]]) + '">' + x[1] + '</span>');
 });
 base.forEach(function(b, i){ if(i !== LS.t && i !== LS.m){ if(solo && !bpIsMeat(b) && soloKeepN.indexOf(ingNorm(b)) < 0) return; cells.push(bpMkCell(b)); } });
 } else {
 base.forEach(function(b){ if(solo && !bpIsMeat(b) && soloKeepN.indexOf(ingNorm(b)) < 0) return; cells.push(bpMkCell(b)); });
 }
 /* ingredienti tolti che non sono nella lista del prodotto: restano comunque barrati (niente riga SENZA) */
 if(!solo) rem.filter(function(r){ return baseN.indexOf(ingNorm(r)) < 0; }).forEach(function(r){ cells.push('<s class="rc-ing-x">' + esc(r) + '</s>'); });
 if(solo) h += '<div class="rc-solo">' + esc(bpSoloText(soloKeep)) + '</div>';
 
  if(cells.length){
    if(ingMode === 'full'){
      h += row(isPizza ? "base pz" : "base", "", cells.join('<i>·</i>'));
    } else if(ingMode === 'compact' && isPizza){
      // Show only icons (🍅, 🧀) without text
      var icons = cells.filter(function(c){ return c.indexOf('rc-ing-ico') >= 0; });
      if(icons.length) h += row("base pz icons", "", icons.join(' '));
    }
  }
 /* senza e extra: SEMPRE visibili, indipendentemente da ingMode */
 var remNotInBase = rem.filter(function(r){ return baseN.indexOf(ingNorm(r)) < 0; });
 var remInBase = rem.filter(function(r){ return baseN.indexOf(ingNorm(r)) >= 0; });
 var allRem = remInBase.concat(remNotInBase);
 if(allRem.length) h += row("senza", "🚫 Senza", up(allRem));
 if(add.length) h += row("extra", "➕ Extra", up(add));
 if(drinkL) h += row("drink", "🥤", esc(drinkL.toUpperCase()));
 if(notes.length) h += row("note", "📝 Note", up(notes));
 other.forEach(function(m){ h += row("other note", "📝 Note", esc(m)); });
 return h ? '<div class="rc-ing-box">' + h + '</div>' : "";
}

var BP_DRINK_RE = /\b(bibit\w*|coca|cola|fanta|sprite|acqua|birra|bira|red ?bull|monster|aranciata|chinotto|limonata|pepsi|succo|ice ?tea|t[eè] (?:freddo|pesca|limone|verde)|the freddo|peroni|moretti|heineken)\b/i;
var BP_FRY_RE = /\b(fritt\w*|crocchett\w*|nugget\w*|anelli( di cipolla)?|olive ascolane|mozzarelline|arancin\w*|suppl[iì]|jalape\w*|alette|wings|stick\w*)\b/i;
function bpRcIsDrink(nm, cat){ return /bibit|bevand|drink/i.test(String(cat || "")) || BP_DRINK_RE.test(String(nm || "")); }
function bpRcBigDrink(nm){
 nm = String(nm || "");
 if(!/\bgrand[ei]\b|\b1[.,]5\s*(?:l|lt|litri?)\b/i.test(nm)) return false;
 var pr = null, cat = ""; try{ pr = bpRcFindProd(nm); cat = pr ? pr.category : ""; }catch(e){}
 return bpRcIsDrink(nm, cat);
}
var BP_FRY_RE2 = /\b(patatin\w*|fries|french fries)\b/i;
var BP_VOL_RE = /^\s*(\d+(?:[.,]\d+)?)\s*(cl|ml|l|lt|litri?|litro)\s*$/i;
function bpVolMl(txt){
 var m = BP_VOL_RE.exec(String(txt || "")); if(!m) return 0;
 var v = parseFloat(m[1].replace(",", ".")), u = m[2].toLowerCase();
 return u === "cl" ? v * 10 : (u === "ml" ? v : v * 1000);
}
/* UNICA classificazione fritti / bibite: scontrino, radar, ordini aperti e cucina usano tutti questa */
window.bpItemFD = function(i){
 var r = {f: 0, d: 0, menu: 0, fname: "", dname: ""};
 try{
 if(!i || bpIsSvc(i.product_name)) return r;
 var q = Number(i.quantity || 1), mu = (typeof bpMenuUnits === "function") ? bpMenuUnits(i) : 0;
 var nm = String(splitPMR(i.product_name).baseName || "").replace(/^men[uù]\s+/i, "").trim();
 if(mu > 0){ r.f = mu; r.d = mu; r.menu = mu; r.fname = nm; return r; } /* ogni menu = 1 patatine + 1 bibita */
 var pr = bpRcFindProd(nm), cat = String((pr && pr.category) || ""), kind = "";
 try{ kind = pr ? getProductKind(pr) : ""; }catch(e){}
 if(kind === "pizza" || kind === "panino" || kind === "piadina") return r;
 if(!pr && /pizz|panin|piadin|kebab|burger/i.test(nm)) return r;
 if(bpRcIsDrink(nm, cat)){ r.d = q; r.dname = nm; }
 else if(/fritt/i.test(cat) || BP_FRY_RE.test(nm) || BP_FRY_RE2.test(nm) || /panzerott/i.test(nm)){ r.f = q; r.fname = nm; }
 }catch(e){}
 return r;
};
window.bpFryDrink = function(items){
 var t = {fri: 0, bib: 0, menu: 0, friN: {}, bibN: {}};
 (items || []).forEach(function(i){
 var r = bpItemFD(i);
 if(r.menu){ t.menu += r.menu; t.fri += r.f; t.bib += r.d; return; }
 if(r.f){ t.fri += r.f; t.friN[r.fname] = (t.friN[r.fname] || 0) + r.f; }
 if(r.d){ t.bib += r.d; t.bibN[r.dname] = (t.bibN[r.dname] || 0) + r.d; }
 });
 return t;
};
/* v95: FRITTI unificati. 1 patatine per pizza normale; pizza MAXI intera = 2; MAXI a gusti con patatine su una meta' = 1 (regola in bpPizzaFries) */
/* patatine DENTRO il panino o la piadina (non quelle del menu, che vanno a parte) */
window.bpFryIn = function(i){ try{ var f = bpDirectPrint.itemInfo(i), n = function(t){ return /^patatine( fritte)?$/i.test(String(t).trim()); }; if((f.add || []).some(n)) return true; return !f.menuRow && (f.base || []).some(n) && !(f.rem || []).some(n); }catch(e){ return false; } };
window.bpFriedPlan = function(items){
 var P = {single: {n: 0, rows: []}, menu: {n: 0, rows: []}, pizza: {n: 0, rows: []}, other: {n: 0, rows: []}, dentro: {n: 0, rows: []}, total: 0};
 (items || []).forEach(function(i){
 try{
 if(!i || bpIsSvc(i.product_name)) return;
 var q = Number(i.quantity || 1), nm = String(splitPMR(i.product_name).baseName || "").replace(/^men[uù]\s+/i, "").trim();
 var w = bpWorkCat(i), fd = bpItemFD(i), maxi = String(i.size || "").toLowerCase() === "maxi";
 var lab = (q > 1 ? q + "x " : "") + nm + (maxi ? " MAXI" : "");
 if(w.k === "pizza" && w.fries > 0){ P.pizza.n += w.fries; P.pizza.rows.push({label: lab, n: w.fries, total: 0}); }
 if(w.k === "panino" && bpFryIn(i)){ P.dentro.n += q; P.dentro.rows.push({label: lab, n: q, total: 0}); } /* b38.512 */
 if(fd.menu > 0){ P.menu.n += fd.menu; P.menu.rows.push({label: (q > 1 ? q + "x " : "") + "Menu " + nm, n: fd.menu, total: 0}); }
 else if(w.k === "fritto"){
 var single = false; try{ single = krIsSingleFries(i); }catch(e){}
 var T = single ? P.single : P.other, n = fd.f > 0 ? fd.f : q;
 T.n += n; T.rows.push({label: lab, n: n, total: Number(i.line_total || 0)});
 }
 }catch(e){}
 });
 P.total = P.single.n + P.menu.n + P.pizza.n + P.other.n + P.dentro.n;
 return P;
};
function bpFriedHtml(items, noPrice, skipMenu){
 var P = bpFriedPlan(items); if(skipMenu && P.menu){ P.total = Math.max(0, P.total - P.menu.n); P.menu = {n: 0, rows: []}; } if(!P.total) return "";
 function grp(ico, title, sub, G, price){
 if(!G.n) return "";
 return '<div class="rc-fry-g"><div class="rc-fry-t"><span>' + ico + ' ' + title + (sub ? ' <small>' + sub + '</small>' : '') + '</span><b>× ' + G.n + '</b></div>' +
 G.rows.map(function(r){ return '<div class="rc-fry-r"><span>' + esc(r.label) + '</span><span>' + (price && !noPrice && r.total ? euro(r.total) : (r.n > 1 || G === P.pizza ? '× ' + r.n : '')) + '</span></div>'; }).join('') + '</div>';
 }
 return '<div class="rc-sec rc-fry"><div class="rc-sec-h"><span>🍟 FRITTI · DA FRIGGERE</span><span>' + P.total + '</span></div>' +
 grp("🍟", "PATATINE SINGOLE", "a parte, fuori menu", P.single, true) +
 grp("🍟🥤", "PATATINE MENU", "incluse nei menu con bibita", P.menu, false) +
 grp("🍕", "PATATINE SU PIZZA", "1 per pizza · MAXI intera 2 · mezza MAXI 1", P.pizza, false) +
 grp("🥙", "PATATINE DENTRO", "nel panino o nella piadina", P.dentro, false) +
 grp("🍤", "ALTRI FRITTI", "", P.other, true) + '</div>';
}

/* ===== FASE 3: helper ricevuta cliente ===== */
function bpSvcSplit(items){
 var r = {food: [], deliv: 0, extra: [], disc: [], sub: 0};
 (items || []).forEach(function(i){
 var n = String(i.product_name || ''), v = Number(i.line_total || 0);
 if(n === 'Supplemento Consegna') r.deliv += v;
 else if(/^Aggiunta manuale/.test(n)) r.extra.push({why: n.replace(/^Aggiunta manuale:?\s*/, ''), v: v});
 else if(/^Sconto manuale/.test(n)) r.disc.push({why: n.replace(/^Sconto manuale:?\s*/, ''), v: Math.abs(v)});
 else if(/^Sconto promo/i.test(n)) r.disc.push({why: 'PROMO ' + n.replace(/^Sconto promo:?\s*/i, ''), v: Math.abs(v)});
 else { r.food.push(i); r.sub += v; }
 });
 return r;
}
function bpUnitPrice(i){ var u = Number(i.unit_price); if(isFinite(u) && u > 0) return u; return Number(i.line_total || 0) / Math.max(1, Number(i.quantity || 1)); }
/* pane da preparare per panini / piadine (lo fa il pizzaiolo) */
/* pane/piadine preparati prima del servizio: niente "PANE DA PREPARARE" e niente passo "pane" al Pizzaiolo. Per riattivarlo: true */
window.BP_PANE_PREP = false;
function bpBreadCount(items){
 var r = {pan: 0, pia: 0};
 if(!window.BP_PANE_PREP) return r;
 (items || []).forEach(function(i){
 try{
 if(bpIsSvc(i.product_name)) return;
 var w = bpWorkCat(i); if(w.k !== 'panino' || w.box) return;
 var b = splitPMR(i.product_name).baseName.toLowerCase().replace(/^men[uù]\s+/, ''), q = Number(i.quantity || 1);
 if(/piadin|durum/.test(b)) r.pia += q;
 else if(/panin|kebab|kebap|burger|hot\s*dog|hotdog|shawarma|falafel|wrap|gyros/.test(b)) r.pan += q;
 }catch(e){}
 });
 return r;
}

/* riepilogo da portare via (fattorino / ritiro): pizze, piadine, panini, patatine, bibite */
window.bpGoSummary = function(items){
  var out = [];
  try{
    var list = (items || []).filter(function(i){ return !bpIsSvc(i.product_name); });
    var pz = {n: 0, maxi: 0, fam: 0, picc: 0}, pia = 0, pan = 0, vas = 0, box = 0, dol = 0, bevQ = 0, bus = 0, panz = 0;
    list.forEach(function(i){
      var q = Number(i.quantity || 1), w = bpWorkCat(i);
      var nm = String(splitPMR(i.product_name).baseName || '').toLowerCase().replace(/^men[u\u00f9]\s+/, ''), sz = String(i.size || '').toLowerCase();
      if(w.k === 'pizza'){
        if(sz === 'maxi') pz.maxi += q;
        else if(/famigli|familia/.test(nm + ' ' + sz)) pz.fam += q;
        else if(/piccol|baby|mini/.test(nm + ' ' + sz)) pz.picc += q;
        else pz.n += q;
      } else if(w.k === 'panino'){
        if(w.box){ if(w.boxNm === 'box') box += q; else vas += q; }
        else if(/piadin|durum/.test(nm)) pia += q; else pan += q;
      } else if(w.k === 'bustina') bus += q;
      else if(w.k === 'fritto' && w.panz) panz += q;
      else if(w.k === 'dolce') dol += q;
      else if(w.k === 'bevanda') bevQ += q;
    });
    var fd = bpFryDrink(list), FP = bpFriedPlan(list);
    var fries = Math.max(0, Math.max(fd.fri || 0, ((FP.menu && FP.menu.n) || 0) + ((FP.single && FP.single.n) || 0) + ((FP.other && FP.other.n) || 0)) - panz);
    var drinks = Math.max(fd.bib || 0, bevQ + (fd.menu || 0));
    var add = function(n, one, many){ if(n > 0) out.push(n + ' ' + (n === 1 ? one : many)); };
    add(pz.n, 'Pizza', 'Pizze');
    add(pz.maxi, 'Pizza Maxi', 'Pizze Maxi');
    add(pz.fam, 'Pizza Famiglia', 'Pizze Famiglia');
    add(pz.picc, 'Pizza Piccola', 'Pizze Piccole');
    add(pia, 'Piadina', 'Piadine');
    add(pan, 'Panino', 'Panini');
    add(vas, 'Vaschetta', 'Vaschette');
    add(box, 'Box', 'Box');
    add(panz, 'Panzerotto', 'Panzerotti');
    add(bus, 'Bustina', 'Bustine');
    add(dol, 'Dolce', 'Dolci');
    var othF = (FP.other && FP.other.n) || 0, oF = {}; (FP.other && FP.other.rows || []).forEach(function(r){ var t = r.label.replace(/^\d+x\s+/, ''); if(!/panzerott/i.test(t)) oF[t] = (oF[t] || 0) + r.n; }); /* b38.512: ogni fritto col suo nome, non tutto «Patatine» */
    add(Math.max(0, fries - Object.keys(oF).reduce(function(s, t){ return s + oF[t]; }, 0)), 'Patatine', 'Patatine'); Object.keys(oF).forEach(function(t){ add(oF[t], t, t); });
    add(drinks, 'Bevanda', 'Bevande');
    var dk = {}; list.forEach(function(i){ var d = window.bpMenuDrink(i.product_name); if(d) dk[d] = (dk[d] || 0) + Number(i.quantity || 1); });
    Object.keys(dk).forEach(function(d){ out.push('↳ ' + dk[d] + ' ' + d.toUpperCase() + ' (menu)'); });
  }catch(e){}
  return out;
};
/* b38.43: conteggi per la sintesi in alto (PIZZE / FAMIGLIA / PANINI / FRITTI / DOLCI / BEVANDE) */
window.bpDashCounts = function(items){
  var R = {pizze: 0, fam: 0, panini: 0, fritti: 0, dolci: 0, bevande: 0};
  try{
    var list = (items || []).filter(function(i){ return !bpIsSvc(i.product_name); }), panz = 0, bevQ = 0;
    list.forEach(function(i){
      var q = Number(i.quantity || 1), w = bpWorkCat(i);
      var nm = String(splitPMR(i.product_name).baseName || '').toLowerCase(), sz = String(i.size || '').toLowerCase();
      if(w.k === 'pizza'){ if(sz === 'maxi' || /famigli|familia/.test(nm + ' ' + sz)) R.fam += q; else R.pizze += q; }
      else if(w.k === 'panino') R.panini += q;
      else if(w.k === 'fritto' && w.panz){ panz += q; }
      else if(w.k === 'dolce') R.dolci += q;
      else if(w.k === 'bevanda') bevQ += q;
    });
    var fd = bpFryDrink(list), FP = bpFriedPlan(list);
    var fries = Math.max(0, Math.max(fd.fri || 0, ((FP.menu && FP.menu.n) || 0) + ((FP.single && FP.single.n) || 0) + ((FP.other && FP.other.n) || 0)) - panz);
    R.fritti = fries + panz;
    R.bevande = Math.max(fd.bib || 0, bevQ + (fd.menu || 0));
  }catch(e){}
  return R;
};
window.bpDashParts = function(items){
  var C = window.bpDashCounts(items), out = [];
  var add = function(n, one, many, pizza){
    if(!(n > 0)) return; var lab = n === 1 ? one : many;
    out.push({segs: pizza ? [{t: ' ' + n + ' ' + lab + ' ', inv: true}] : [{t: '[', inv: false}, {t: ' ' + n + ' ', inv: true}, {t: ' ' + lab + ']', inv: false}]});
  };
  add(C.pizze, 'PIZZA', 'PIZZE', true); add(C.fam, 'FAMIGLIA', 'FAMIGLIA', true); add(C.panini, 'PANINO', 'PANINI');
  add(C.fritti, 'FRITTI', 'FRITTI'); add(C.dolci, 'DOLCE', 'DOLCI'); add(C.bevande, 'BEVANDA', 'BEVANDE');
  return out;
};
window.bpOvenLines = function(items){
  var f = function(G){ try{ return (G || []).map(function(g){ return g.n.map(function(x){ return x.q + 'x ' + x.n; }).join(', ') + ': ' + g.l.join(', '); }).join(' | '); }catch(e){ return ''; } };
  var food = (items || []).filter(function(i){ return !bpIsSvc(i.product_name); }), pre = '', post = '';
  try{ pre = f(window.bpPreFo ? bpPreFo.groups(food) : []); }catch(e){}
  try{ post = f(window.bpPB ? bpPB.groups(food) : []); }catch(e){}
  return {pre: pre, post: post};
};
/* b38.43: articoli raggruppati per reparto (PIZZE / PANINI / ...), come nella ricevuta classica ma leggeri */
window.bpCompactGroups = function(items){
  var G = {pizza: [], panino: [], box: [], dolce: [], fritto: [], panz: [], bustina: [], bevanda: [], svc: []};
  (items || []).forEach(function(i){
    var w = {k: 'panino'}; try{ w = bpWorkCat(i); }catch(e){}
    if(bpIsSvc(i.product_name) || String(i.size || '').toLowerCase() === 'servizio' || w.k === 'servizio') G.svc.push(i);
    else (w.panz ? G.panz : (w.box ? G.box : (G[w.k] || G.panino))).push(i);
  });
  var q = function(a){ return a.reduce(function(n, i){ return n + Number(i.quantity || 1); }, 0); }, out = [];
  [['PIZZE', 'pizza'], ['PANINI & PIADINE', 'panino'], ['VASCHETTE & BOX', 'box'], ['PANZEROTTI', 'panz'], ['FRITTI', 'fritto'], ['DOLCI', 'dolce'], ['BUSTINE', 'bustina'], ['BEVANDE', 'bevanda']].forEach(function(x){ if(G[x[1]].length) out.push({title: x[0], n: q(G[x[1]]), arr: G[x[1]]}); });
  if(G.svc.length) out.push({title: '', n: 0, arr: G.svc});
  return out;
};
/* allergie / senza glutine: righe + note */
var BP_ALG_RE = /senza\s+glutin\w*|gluten[\s-]*free|celiac\w*|allerg\w*|intolleran\w*|senza\s+lattosio|lactose[\s-]*free|arachid\w*|frutta\s+a\s+guscio/i;
function bpAllergyScan(items, noteText){
 var rows = [], note = '';
 (items || []).forEach(function(i){
 try{
 if(bpIsSvc(i.product_name)) return;
 var raw = String(i.product_name || ''), m = raw.match(new RegExp(BP_ALG_RE.source, 'ig'));
 if(m){
 var seen = {}, tags = []; m.forEach(function(t){ t = t.toUpperCase().replace(/\s+/g, ' '); if(!seen[t]){ seen[t] = 1; tags.push(t); } });
 rows.push({q: Number(i.quantity || 1), name: splitProductAndMods(raw).baseName, tags: tags});
 }
 }catch(e){}
 });
 if(noteText && BP_ALG_RE.test(String(noteText))) note = String(noteText).trim();
 return {rows: rows, note: note, any: rows.length > 0 || !!note};
}
function bpPOpt(k){ try{ var o = JSON.parse(localStorage.getItem('bp_print_opts_v1') || '{}') || {}; return o[k] === undefined ? true : !!o[k]; }catch(e){ return true; } }
function bpShopFooterParts(){
 var c = (window.bpShop && window.bpShop.cfg) ? window.bpShop.cfg() : {};
 return {thanks: c.footer || 'Grazie e buon appetito!', hours: c.hours || '', wa: c.wa || ''};
}
/* b38.43 step 2 · ricevuta COMPATTA in HTML (RawBT raster / window.print): stessa logica di compactReceiptDoc */
function bpReceiptQrOn(){ try{ return !(window.TemplateConfig && window.TemplateConfig.get('ops.receiptQr', true) === false); }catch(e){ return true; } }
/* b38.43f: Classico = percorso di stampa ORIGINALE (nessuna coda, nessun invio a pezzi, nessun pulitore), isolato dal Compatto */
window.bpLegacyPrint = function(){ try{ return window.TemplateConfig && window.TemplateConfig.get('ops.receiptStyle', 'compact') === 'legacy'; }catch(e){ return false; } };
function bpReceiptStyle(){ try{ var v = window.TemplateConfig ? window.TemplateConfig.get('ops.receiptStyle', 'compact') : 'compact'; return (v === 'legacy' || v === 'ibrido1' || v === 'ibrido2') ? v : 'compact'; }catch(e){ return 'compact'; } }
function bpAllergyHtmlCompact(ALG){
 var seen = {}, tags = [];
 ALG.rows.forEach(function(r){ r.tags.forEach(function(t){ var k = String(t).toUpperCase(); if(!seen[k]){ seen[k] = 1; tags.push(k); } }); });
 return '<div style="margin:3px 6px;color:#000"><div style="background:#000;color:#fff;text-align:center;font-size:14px;font-weight:950;padding:2px 4px;border-radius:3px;-webkit-print-color-adjust:exact;print-color-adjust:exact">ALLERGIA: ' + esc(tags.join(' / ')) + '</div>' + ALG.rows.map(function(r){ return '<div style="font-size:15px;font-weight:900;line-height:1.2">' + r.q + '× ' + esc(r.name) + '</div>'; }).join('') + (ALG.note ? '<div style="font-size:15px;font-weight:900">NOTE: ' + esc(ALG.note) + '</div>' : '') + '</div>';
}
function buildCompactReceiptHtml(o, items){
 try{ var __bn = window.bpItemNotes && window.bpItemNotes.apply(o, items); if(__bn){ o = __bn.o; items = __bn.items; } }catch(e){} /* b38.335 */
 var DP = window.bpDirectPrint; if(!DP || typeof DP.itemInfo !== 'function' || !window.bpShop) return '';
 var pn = splitTimeAndNotes(o.notes), tblNo = ''; try{ tblNo = bpTableNo(o); }catch(e){}
 var isCons = String(o.order_type || '').toLowerCase().indexOf('consegna') >= 0;
 var notes = pn.cleanNotes || '';
 if(tblNo && notes) notes = String(notes).replace(/(?:🍽️?\s*)?\btavolo\s*(?:n[°o.]?\s*)?\d{1,3}\b[\s·,;\-–]*/gi, '').trim();
 var custRaw = String(o.customer_name || '').trim();
 var custIsTable = !!tblNo && /^(?:🍽️?\s*)?tavolo\s*(?:n[°o.]?\s*)?\d{1,3}$/i.test(custRaw);
 var regHM = ''; try{ regHM = new Date(o.created_at).toLocaleTimeString('it-IT', {hour: '2-digit', minute: '2-digit'}); }catch(e){}
 var tl = isCons ? 'DOMICILIO' : (tblNo ? 'TAVOLO ' + tblNo : (/tavolo/i.test(String(o.order_type || '')) ? 'TAVOLO' : 'ASPORTO'));
 var C = 'text-align:center;color:#000;';
 var h = '<div class="receipt-card" id="printableReceiptCard" data-rcstyle="compact">';
 try{ if(window.bpCc && window.bpCc.isPrio(o)) h += '<div data-noar="1" style="background:#000;color:#fff;text-align:center;font-weight:950;font-size:18px;padding:3px;margin:2px 0;-webkit-print-color-adjust:exact;print-color-adjust:exact">* PRIORIT\u00c0 / ATTENZIONE *</div>'; }catch(e){}
 try{
  var c0 = window.bpShop.cfg();
  if(window.bpShop.popt('logo') && c0.logo) h += '<img src="' + esc(c0.logo) + '" alt="" style="display:block;margin:0 auto 2px;max-width:55%;max-height:64px;object-fit:contain">';
  if(window.bpShop.popt('shop')) h += '<div style="' + C + 'font-size:16px;font-weight:950;text-transform:uppercase">' + esc(c0.name || bpBrandName()) + '</div>';
 }catch(e){}
 h += '<div style="' + C + 'font-size:11px;font-weight:800">DOCUMENTO NON FISCALE - uso interno</div>';
 try{ if(window.bpOnlineRcHtml) h += bpOnlineRcHtml(o); }catch(e){}
 h += '<div style="' + C + 'font-size:30px;font-weight:950;letter-spacing:1px;line-height:1.1;padding-top:4px">' + esc(tl) + '</div>';
 var t0 = String(pn.time || '').trim();
 if(t0){ var tt = /^\d/.test(t0) ? 'ORE ' + t0 : t0.toUpperCase(); h += '<div style="' + C + 'font-size:' + (tt.length > 10 ? 30 : 44) + 'px;font-weight:950;line-height:1.1">' + esc(tt) + '</div>'; }
 var ban = ''; try{ ban = window.bpShop.bannerHtml(o); }catch(e){}
 ban = ban.replace(/<div style="font-size:11px[^>]*>N° GIORNALIERO<\/div>/, '').replace('font-size:46px', 'font-size:84px').replace(/(font-size:84px[^>]*>[^<]*<\/div>)/, '$1' + (bpPOpt('ordine') ? '<div style="font-size:20px;font-weight:950">#' + esc(o.id) + '</div>' : '')).replace('border-bottom:2px solid #000;', 'border-bottom:0;');
 h += ban;
 if(regHM) h += '<div style="' + C + 'font-size:13px;font-weight:800">reg. ' + regHM + '</div>';
 try{
  var ALG = bpAllergyScan(items, notes);
  if(ALG.any) h += bpAllergyHtmlCompact(ALG);
 }catch(e){}
 try{
  var DPh = window.bpDashParts(items);
  if(DPh.length) h += '<div style="' + C + 'padding:4px 4px;font-size:19px;font-weight:950;line-height:2">' + DPh.map(function(x){ return x.segs.map(function(g){ return g.inv ? '<span style="display:inline-block;background:#000;color:#fff;padding:4px 8px;border-radius:4px;font-size:.88em;line-height:1.25;-webkit-print-color-adjust:exact;print-color-adjust:exact">' + esc(g.t.trim()) + '</span>' : esc(g.t).replace(/^\[$/, '[&nbsp;').replace(/^ /, '&nbsp;'); }).join(''); }).join('&nbsp;&nbsp;') + '</div>';
  var OVh = window.bpOvenLines(items);
  if(OVh.pre) h += '<div style="padding:0 6px;color:#000;font-size:16px;font-weight:950;line-height:1.2">&gt;&gt; PRIMA FORNO: ' + esc(OVh.pre) + '</div>';
  if(OVh.post) h += '<div style="padding:0 6px;color:#000;font-size:16px;font-weight:950;line-height:1.2">&gt;&gt; DOPO FORNO: ' + esc(OVh.post) + '</div>';
 }catch(e){}
 var SEP = '<div style="border-top:2px solid #000;margin:5px 0"></div>';
 h += SEP + '<div style="padding:0 6px;color:#000">';
 var mod = function(sg, txt){ return '<div style="margin-left:4ch;font-size:16px;font-weight:900;line-height:1.5">' + '<span style="font-size:2em;font-weight:950;line-height:.8;vertical-align:-.12em">' + (sg === '-' ? '\u2212' : sg) + '</span> ' + (sg === '-' ? 'SENZA ' : '') + esc(txt) + '</div>'; };
 var totalQty = 0;
 window.bpCompactGroups(items).forEach(function(g){
 if(g.title) h += '<div style="display:flex;justify-content:space-between;background:#000;color:#fff;font-size:15px;font-weight:950;padding:3px 8px;margin-top:6px;border-radius:3px;-webkit-print-color-adjust:exact;print-color-adjust:exact"><span>' + esc(g.title) + '</span><span>' + g.n + '</span></div>';
 g.arr.forEach(function(i){
  var inf = DP.itemInfo(i), price = euro(i.line_total);
  if(inf.service){ h += '<div style="display:flex;justify-content:space-between;font-size:14px;font-weight:800"><span>' + esc(inf.title) + '</span><span>' + price + '</span></div>'; return; }
  totalQty += inf.qty;
  var hd = inf.head; if(inf.menuRow && !/^men[uù]\b/i.test(hd)) hd = 'Menu ' + hd;
  try{ var cl = bpCompletoLabel(i); if(cl) hd += ' (' + cl + ')'; }catch(e){}
  h += '<div style="display:flex;justify-content:space-between;gap:6px;margin-top:5px;font-size:23px;font-weight:950;line-height:1.15"><span>' + inf.qty + '× ' + esc(hd) + '</span><span style="white-space:nowrap">' + price + '</span></div>';
  if(inf.qty > 1) h += '<div style="margin-left:4ch;font-size:12px;font-weight:700">' + inf.qty + ' × ' + euro(bpUnitPrice(i)) + '</div>';
  if(inf.gusti) inf.gusti.parts.forEach(function(pt){ h += mod('·', '1/' + inf.gusti.parts.length + ' ' + String(pt.name).toUpperCase()); (pt.mods || []).forEach(function(t){ t = String(t); h += mod(/^senza\s+/i.test(t) ? '-' : (t.charAt(0) === '+' ? '+' : '!'), t.replace(/^senza\s+/i, '').replace(/^\+\s*/, '')); }); });
  if(inf.solo){ var st = 'SOLO'; try{ st = bpSoloText(inf.soloKeep); }catch(e){} h += mod('!', st); }
  if(!inf.solo) inf.rem.forEach(function(x){ h += mod('-', x); });
  inf.add.forEach(function(x){ h += mod('+', x); });
  inf.notes.forEach(function(x){ h += mod('!', x); });
  inf.other.forEach(function(x){ h += mod('!', x); });
 });
 });
 if(!items.length) h += '<div style="text-align:center">Nessun prodotto registrato.</div>';
 h += '</div>';
 if(notes) h += SEP + '<div style="padding:0 6px;font-size:18px;font-weight:950;color:#000">! ' + esc(notes) + '</div>';
 h += SEP;
 var big = function(sz, txt, extra){ return '<div style="padding:0 6px;color:#000;font-size:' + sz + 'px;font-weight:950;line-height:1.15;' + (extra || '') + '">' + esc(txt) + '</div>'; };
 if(!custIsTable && (custRaw || isCons)) h += big(24, custRaw || 'Cliente');
 if(o.address) h += big(21, o.address, 'text-decoration:underline');
 if(o.phone) h += big(21, 'Tel. ' + o.phone);
 if(custRaw || o.address || o.phone) h += SEP;
 if(!tblNo){ try{ var bg = bpGoSummary(items); if(bg.length) h += '<div style="padding:2px 6px;color:#000;font-size:18px;font-weight:950;line-height:1.9">BORSA: ' + bg.map(function(it){ var m = String(it).replace(/Pizz[ae] Maxi/g, 'Famiglia').match(/^(\d+)\s+(.*)$/); return m ? '<span style="display:inline-block;background:#000;color:#fff;padding:2px 8px;border-radius:4px;font-size:.88em;line-height:1.2;-webkit-print-color-adjust:exact;print-color-adjust:exact">' + m[1] + '</span> ' + esc(m[2]) : esc(it); }).join(', ') + '</div>' + SEP; }catch(e){} }
 var SV = bpSvcSplit(items), row = function(l, v){ return '<div style="display:flex;justify-content:space-between;padding:0 6px;font-size:15px;font-weight:900;color:#000"><span>' + l + '</span><span>' + v + '</span></div>'; };
 if(SV.deliv) h += row('Consegna:', '+ ' + euro(SV.deliv));
 SV.extra.forEach(function(x){ h += row('Extra' + (x.why ? ' (' + esc(x.why) + ')' : '') + ':', '+ ' + euro(x.v)); });
 SV.disc.forEach(function(x){ h += row('Sconto' + (x.why ? ' (' + esc(x.why) + ')' : '') + ':', '- ' + euro(x.v)); });
 var tot = Number(o.total || 0), posDue = false; try{ posDue = bpPosDue(o); }catch(e){}
 var pay = 'CONTANTI'; try{ pay = bpPayTx(o).toUpperCase(); }catch(e){}
 var bx = 'margin:6px;border:3px solid #000;padding:5px 4px;' + C;
 if(pn.paid){
  h += '<div style="' + bx + '"><div style="font-size:40px;font-weight:950;line-height:1.1">PAGATO</div><div style="font-size:18px;font-weight:950">TOTALE ' + euro(tot) + ' · ' + totalQty + ' pz</div></div>';
 } else if(posDue){
  h += '<div style="' + bx + '"><div style="font-size:26px;font-weight:950">PAGA CON POS</div><div style="font-size:40px;font-weight:950;line-height:1.1">' + euro(tot) + '</div><div style="font-size:15px;font-weight:950">' + (isCons ? '*** PORTA IL POS ***' : '*** DA INCASSARE COL POS ***') + '</div></div>';
 } else {
  h += '<div style="' + bx + '"><div style="font-size:26px;font-weight:950;line-height:1.6">INCASSA <span style="display:inline-block;background:#000;color:#fff;padding:3px 10px;border-radius:4px;line-height:1.2;-webkit-print-color-adjust:exact;print-color-adjust:exact">' + euro(tot) + '</span> ' + esc(pay) + '</div>';
  if(pn.cashInfo){
   var m = String(pn.cashInfo).replace(',', '.').match(/(\d+(?:\.\d+)?)/), g = m ? parseFloat(m[1]) : NaN;
   h += '<div style="font-size:22px;font-weight:950;margin-top:2px">' + (g > tot ? 'Paga ' + euro(g) + ' → RESTO ' + euro(Math.round((g - tot) * 100) / 100) : 'Cassa: ' + esc(pn.cashInfo)) + '</div>';
  }
  h += '</div>';
 }
 if(isCons && o.address && bpReceiptQrOn()){
  var qr = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(bpNavDest(o).q);
  h += '<div style="' + C + 'padding:2px 0 4px"><div style="font-size:12px;font-weight:800">Naviga</div><img src="https://api.qrserver.com/v1/create-qr-code/?size=170x170&margin=0&data=' + encodeURIComponent(qr) + '" alt="QR Maps" onerror="this.style.display=\'none\'" style="width:110px;height:110px"></div>';
 }
 return h + '</div>';
}
function buildReceiptHtml(o, items){
 let when = new Date(o.created_at).toLocaleString('it-IT',{dateStyle:'short',timeStyle:'short'});
 let minsAgo = Math.max(0, Math.round((Date.now()-new Date(o.created_at).getTime())/60000));
 let urg = getOrderUrgencyMeta(o);
 let isConsegna = String(o.order_type||'').toLowerCase().includes('consegna');
 let tblNo = ''; try{ tblNo = bpTableNo(o); }catch(e){}
 let typeLabel = isConsegna ? '🛵 CONSEGNA DOMICILIO' : (tblNo ? '🍽️ TAVOLO ' + esc(tblNo) : (/tavolo/i.test(String(o.order_type||'')) ? '🍽️ TAVOLO' : '🛍️ RITIRO ASPORTO'));
 let payMethod = o.payment_method || 'Contanti';
 let parsedNotes = splitTimeAndNotes(o.notes);
 /* il tavolo compare una sola volta (pill in alto + riga cliente): lo tolgo dalle note */
 const TBL_RE = /(?:🍽️?\s*)?\btavolo\s*(?:n[°o.]?\s*)?\d{1,3}\b[\s·,;\-–]*/gi;
 if(tblNo && parsedNotes && parsedNotes.cleanNotes){
 parsedNotes = Object.assign({}, parsedNotes, {cleanNotes: String(parsedNotes.cleanNotes).replace(TBL_RE, '').trim()});
 }
 const custRaw = String(o.customer_name || '').trim();
 const custIsTable = !!tblNo && /^(?:🍽️?\s*)?tavolo\s*(?:n[°o.]?\s*)?\d{1,3}$/i.test(custRaw);
 const shortOp = (em)=>{ let l = String(em || '').split('@')[0].replace(/[._-]+/g, ' ').trim(); if(!l) return ''; l = l.split(' ')[0]; return l.charAt(0).toUpperCase() + l.slice(1, 10); };
 let foodItems = items.filter(i=>!bpIsSvc(i.product_name));
 let totalQty = foodItems.reduce((s,i)=>s+Number(i.quantity||1), 0);
 let grandQty = totalQty;
 try{
 let _fd = bpFryDrink(items), _fp = bpFriedPlan(items);
 grandQty = totalQty + ((_fp.menu && _fp.menu.n) || 0) + (_fd.menu || 0); /* patatine SU pizza = parte della pizza, non pezzi in piu' */
 }catch(e){ grandQty = totalQty; }
 let menuBoxHtml = ''; /* v37: NON DIMENTICARE ora e' la terza sezione dentro l'elenco */

 const bpRenderRcItem = (i)=>{
 let parsed = splitProductAndMods(i.product_name);
 let isService = bpIsSvc(i.product_name) || String(i.size||'').toLowerCase() === 'servizio';
 let isMaxi = String(i.size||'').toLowerCase()==='maxi';
 let isDrink = false, volTxt = '', volMl = 0, pr0 = null;
 if(!isService){ try{ pr0 = bpRcFindProd(parsed.baseName); isDrink = bpRcIsDrink(parsed.baseName, pr0 ? pr0.category : ''); }catch(e){} }
 if(isDrink){ /* bibite: la "descrizione" (33cl, 1.5L...) è il formato → sulla stessa riga del nome */
 let desc = [];
 try{ if(pr0) desc = ingUnique(parseIngredients(pr0.description)); }catch(e){}
 let rest = [], extra = [];
 parsed.mods.forEach(function(m){ if(bpVolMl(m) > 0) extra.push(String(m).replace(/\s+/g, '')); else rest.push(m); });
 let all = desc.map(function(x){ return String(x).trim(); }).filter(Boolean);
 extra.forEach(function(x){ if(all.indexOf(x) < 0) all.push(x); });
 volTxt = all.join(' · ');
 all.forEach(function(x){ volMl = Math.max(volMl, bpVolMl(x.replace(/\s+/g, ''))); });
 parsed = {baseName: parsed.baseName, mods: rest};
 }
 let bigDrink = !isService && !isMaxi && (bpRcBigDrink(parsed.baseName) || (isDrink && volMl >= 1000));
 let sizeTag = isService ? '' : (isMaxi
 ? `<span class="rc-size-tag maxi">MAXI</span>`
 : (bigDrink ? `<span class="rc-size-tag maxi">XL</span>` : (isDrink ? '' : `<span class="rc-size-tag normale">${String(i.size||"").toLowerCase()==="baby" ? "Baby" : "Normale"}</span>`)));
 let volHtml = volTxt ? `<span class="rc-vol">${esc(volTxt)}</span>` : '';
 let isMenuRow = false; try{ isMenuRow = !isService && ((window.bpIsMenu && bpIsMenu(parsed)) || (typeof bpMenuUnits === 'function' && bpMenuUnits(i) > 0)); }catch(e){}

 if(!isService && bpIsInt(i.product_name)){ sizeTag = bpIntTag(i.size); parsed = {baseName: parsed.baseName, mods: bpNoInt(parsed.mods)}; }

 let modsLines = bpRcModsHtml(parsed, isService, isDrink);

 return `
 <div class="rc-item">
 <div class="rc-item-top${isDrink ? ' rc-dl' : ''}">
 <div class="${isDrink ? 'rc-dl-main' : ''}">
 <span class="rc-qty-badge">${i.quantity}×</span>
 <span class="rc-item-name${window.bpToneCls ? bpToneCls(parsed.baseName) : ''}">${bpNameHtml((isMenuRow && !/^men[uù]\b/i.test(parsed.baseName) ? 'Menu ' : '')+parsed.baseName)}</span>${isMenuRow ? '<span class="rc-size-tag menu">🍟🥤 MENU</span>' : ''}${(function(){ try{ var lb = bpCompletoLabel(i); return lb ? '<span class="kr-completo rc-completo-par" style="font-weight:900;margin-inline-start:6px;white-space:nowrap">(' + lb + ')</span>' : ''; }catch(e){ return ''; } })()}
 ${sizeTag}${volHtml}
 </div>
 <div class="rc-item-price">${euro(i.line_total)}</div>
 </div>
 ${(!isService && Number(i.quantity||1) > 1) ? `<div class="rc-unit" style="padding-left:4ch;font-size:11px;font-weight:700">${i.quantity} × ${euro(bpUnitPrice(i))}</div>` : ''}
 ${modsLines}
 ${isMenuRow ? (function(){ var mu = 0; try{ mu = bpItemFD(i).menu || 0; }catch(e){} mu = mu || Number(i.quantity || 1); return '<div class="rc-incl" style="margin:1px 0 2px 4ch;padding-left:6px;border-left:3px solid #000;font-weight:900;font-size:13px;line-height:1.25">└─ INCL. MENU: ' + mu + '× Patatine Fritte<br>└─ INCL. MENU: ' + mu + '× Bibita' + (window.bpMenuDrink(i.product_name) ? ' (' + window.bpMenuDrink(i.product_name).toUpperCase() + ')' : '') + '</div>'; })() : ''}
 </div>
 `;
 };

 // v38: ricevuta principale (consegna/cassa): PIZZE / PANINI & PIADINE / DOLCI / FRITTI / BEVANDE, ognuna con conteggio
 let itemsHtml = '<p class="muted">Nessun prodotto registrato.</p>', checkHtml = '';
 if(items.length){
 let G = {pizza: [], panino: [], box: [], dolce: [], fritto: [], bevanda: [], servizio: [], bustina: [], panz: []};
 items.forEach(function(i){ let w = {k: 'panino'}; try{ w = bpWorkCat(i); }catch(e){} (w.panz ? G.panz : (w.box ? G.box : (G[w.k] || G.panino))).push(i); });
 const q = (arr)=>arr.reduce((n, i)=>n + Number(i.quantity||1), 0);
 let fd = {fri: 0, bib: 0, menu: 0};
 try{ fd = bpFryDrink(items); }catch(e){}
 let pzF = 0; G.pizza.forEach(function(i){ try{ pzF += bpWorkCat(i).fries || 0; }catch(e){} });
 let FP = {total: 0}; try{ FP = bpFriedPlan(items); }catch(e){}
 let nFri = (fd.fri || 0), nBib = Math.max(fd.bib || 0, q(G.bevanda) + (fd.menu || 0));
 let subF = fd.menu ? 'patatine dei menu: ' + fd.menu : '';
 let frPz = G.pizza.filter(function(i){ try{ return (bpWorkCat(i).fries || 0) > 0; }catch(e){ return false; } });
 let frPzNames = frPz.map(function(i){ var nm = ''; try{ nm = splitProductAndMods(i.product_name).baseName; }catch(e){ nm = i.product_name; } return (Number(i.quantity||1) > 1 ? i.quantity + '× ' : '') + nm + (String(i.size||'').toLowerCase() === 'maxi' ? ' MAXI' : (String(i.size||'').toLowerCase() === 'baby' ? ' BABY' : '')); }).join(' · ');
 let frPzCount = q(frPz);
 const sec = (ico, title, n, arr, sub, raw)=>`<div class="rc-sec"><div class="rc-sec-h"><span>${ico} ${title}</span><span>${n}</span></div>${sub ? `<div class="rc-sec-sub">${sub}</div>` : ''}${raw || ''}${arr.map(bpRenderRcItem).join('')}</div>`;
 const pzNoteHtml = parsedNotes.cleanNotes ? '<div class="rc-pz-note">📝 <b>NOTE PIZZA:</b> ' + esc(parsedNotes.cleanNotes) + '</div>' : '';
 let out = '';
 var BR = bpBreadCount(items);
 var breadHtml = (BR.pan || BR.pia) ? '<div class="rc-pz-bread" style="margin:3px 0;padding:2px 4px;border:1.5px dashed #000;font-weight:900;font-size:13px">🥖 PANE DA PREPARARE: ' + [BR.pan ? 'Panini ×' + BR.pan : '', BR.pia ? 'Piadine ×' + BR.pia : ''].filter(Boolean).join(' · ') + '</div>' : '';
 if(G.pizza.length) out += sec('🍕', 'PIZZE', q(G.pizza), G.pizza, '', pzNoteHtml).replace(/<\/div>$/, breadHtml + '</div>');
 else if(breadHtml) out += breadHtml;
 if(G.panino.length) out += sec('🥙', 'PANINI &amp; PIADINE', q(G.panino), G.panino, '');
 if(G.box.length) out += sec('🥡', 'VASCHETTE &amp; BOX', q(G.box), G.box, '');
 if(G.dolce.length) out += sec('🍰', 'DOLCI', q(G.dolce), G.dolce, '');
 if(G.bustina.length) out += sec('🧂', 'BUSTINE', q(G.bustina), G.bustina, '');
 out += bpFriedHtml(items, false, true);
 if(G.bevanda.length) out += sec('🥤', 'BEVANDE', q(G.bevanda), G.bevanda, '');
 itemsHtml = out || itemsHtml;
 let cells = [['🍕', q(G.pizza)], ['🥙', q(G.panino)], ['🍰', q(G.dolce)], ['🍟', ((FP.total || 0) - ((FP.pizza && FP.pizza.n) || 0)) || nFri], ['🥤', nBib]].filter(c=>c[1]);
 /* v100: RIEPILOGO ORDINE rimosso dall'HTML termico */
 }

 // chi ha registrato / modificato l'ordine (ex patch v27 + v29)
 let who = o.created_by_email || '';
 if(!who && String(o.id).indexOf('OFF-') === 0){ let u = el('userEmail'); who = u ? (u.textContent || '') : ''; }
 let operatorHtml = (who && bpPOpt('op'))
 ? `<div class="rc-customer-box" style="border-top:0;padding-top:4px"><div class="rc-customer-row"><strong class="lbl">👤 Operatore:</strong> <span style="font-weight:800">${esc(shortOp(who))}</span></div></div>`
 : '';
 let editorHtml = '';
 if(o.updated_by_email && bpPOpt('op')){
 let t = '';
 try{ if(o.updated_at) t = ' · ' + new Date(o.updated_at).toLocaleTimeString('it-IT', {hour: '2-digit', minute: '2-digit'}); }catch(e){ bpWarn(e); }
 editorHtml = `<div class="rc-customer-box" style="border-top:0;padding-top:4px"><div class="rc-customer-row"><strong class="lbl">✏️ Modifica:</strong> <span style="font-weight:800">${esc(shortOp(o.updated_by_email)) + t}</span></div></div>`;
 }
 var idParts = [];
 if(who && bpPOpt('op')) idParts.push('Operatore: <b>' + esc(shortOp(who)) + '</b>');
 if(o.updated_by_email && bpPOpt('op')){
 var tt = ''; try{ if(o.updated_at) tt = ' · ' + new Date(o.updated_at).toLocaleTimeString('it-IT', {hour: '2-digit', minute: '2-digit'}); }catch(e){ bpWarn(e); }
 idParts.push('✏️ Modifica: <b>' + esc(shortOp(o.updated_by_email)) + tt + '</b>');
 }
 var idN = Math.max(12, idParts.join(' · ').replace(/<[^>]+>/g, '').length + 3);
 let idLineHtml = idParts.length ? '<div class="rc-idline" style="--n:' + idN + '"><span class="rc-idtxt">' + idParts.join(' <i>·</i> ') + '</span></div>' : '';
 // QR per la recensione Google (ex patch v31)
 let reviewHtml = `
 <div class="rc-review" style="margin:6px 10px;padding:5px 8px;border:1.5px dashed #101828;border-radius:8px;display:flex;align-items:center;gap:8px">
 <img src="https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(GOOGLE_REVIEW_URL)}" alt="QR Google Review" onerror="this.style.display='none'" style="width:50px;height:50px;flex:0 0 auto;border-radius:4px">
 <div style="font-size:11.5px;font-weight:850;line-height:1.25;text-align:left">⭐ Lasciaci una recensione su Google!<br><span style="font-weight:700;color:#475467;font-size:10.5px">Inquadra il QR · ${bpBrandHtml()}</span></div>
 </div>
 `;

 /* --- FASE 3: blocchi dedicati --- */
 const timeTxt = String((parsedNotes && parsedNotes.time) || 'Subito');
 let regHM = ''; try{ regHM = new Date(o.created_at).toLocaleTimeString('it-IT', {hour: '2-digit', minute: '2-digit'}); }catch(e){}
 const regSp = regHM ? ' <span style="font-weight:750;font-size:12px;color:#475467;white-space:nowrap">· reg. ' + regHM + '</span>' : '';
 const SVC = bpSvcSplit(items);
 const ALG = bpAllergyScan(items, parsedNotes && parsedNotes.cleanNotes);
 let allergyHtml = '';
 if(ALG.any){
 allergyHtml = '<div class="rc-alg" style="margin:5px 6px;border:3px double #000;padding:4px 6px;text-align:center;color:#000">' +
 '<div style="font-size:15px;font-weight:950;letter-spacing:0">*** ALLERGIE / SENZA GLUTINE ***</div>' +
 ALG.rows.map(function(r){ return '<div style="font-size:19px;font-weight:950;line-height:1.2">' + r.q + '× ' + esc(r.name) + ' <span style="border:2px solid #000;padding:0 4px">' + esc(r.tags.join(' · ')) + '</span></div>'; }).join('') +
 (ALG.note ? '<div style="font-size:17px;font-weight:950;line-height:1.2;margin-top:2px">NOTE: ' + esc(ALG.note) + '</div>' : '') +
 '<div style="font-size:15px;font-weight:950">*** ATTENZIONE ***</div></div>';
 }
 const timeHeroHtml = `<div class="rc-time-hero"><span class="t-lbl">⏰ ORARIO RICHIESTO:</span><span class="t-val">${esc(timeTxt)}</span></div>`;
 const custBoxHtml = `<div class="rc-customer-box">
 ${custIsTable ? '' : `<div class="rc-customer-row"><strong class="lbl">👤 Cliente:</strong> <span style="font-weight:900;font-size:15px">${esc(o.customer_name||'Cliente al banco')}</span>${regSp}</div>`}
 ${tblNo ? `<div class="rc-customer-row"><strong class="lbl">🍽️ Tavolo:</strong> <span style="font-weight:900;font-size:20px">${esc(tblNo)}</span>${custIsTable ? regSp : ''}</div>` : ''}
 ${o.phone ? `<div class="rc-customer-row"><strong class="lbl">📞 Telefono:</strong> <span style="font-weight:800">${esc(o.phone)}</span></div>` : ''}
 ${o.address ? `<div class="rc-customer-row"><strong class="lbl">📍 Indirizzo:</strong> <span style="font-weight:900;text-decoration:underline">${esc(o.address)}</span></div>` : ''}
 </div>`;
 const delivHtml = `<div class="rc-deliv" style="margin:5px 6px;border:3px solid #000;padding:5px 8px;color:#000">
 <div style="font-size:14px;font-weight:950;border-bottom:2px solid #000;padding-bottom:2px;margin-bottom:3px">🛵 CONSEGNA · PER IL FATTORINO</div>
 <div style="font-size:17px;font-weight:950;line-height:1.2">👤 ${esc(o.customer_name||'Cliente')}${regSp}</div>
 ${o.address ? `<div style="font-size:19px;font-weight:950;line-height:1.2;margin-top:2px">📍 ${esc(o.address)}</div>` : ''}
 ${o.phone ? `<div style="font-size:18px;font-weight:950;line-height:1.2;margin-top:2px">📞 ${esc(o.phone)}</div>` : ''}
 <div style="font-size:18px;font-weight:950;margin-top:3px;border-top:2px dashed #000;padding-top:2px">⏰ ORARIO: ${esc(timeTxt)}</div>
 </div>`;
 const sumRow = (l, v, cls)=>`<div class="rc-summary-row ${cls||''}"><span>${l}</span><strong>${v}</strong></div>`;
 let sumHtml = sumRow('Subtotale:', euro(SVC.sub));
 if(SVC.deliv) sumHtml += sumRow('Consegna:', '+ ' + euro(SVC.deliv));
 SVC.extra.forEach(function(x){ sumHtml += sumRow('Extra' + (x.why ? ' (' + esc(x.why) + ')' : '') + ':', '+ ' + euro(x.v)); });
 SVC.disc.forEach(function(x){ sumHtml += sumRow('Sconto' + (x.why ? ' (' + esc(x.why) + ')' : '') + ':', '- ' + euro(x.v)); });
 const FT = bpShopFooterParts();

 return `
 <div class="receipt-card" id="printableReceiptCard">
 ${window.bpCc ? window.bpCc.html(o) : ''}
 ${window.bpShop ? window.bpShop.custHeadHtml() : ''}
 ${window.bpShop ? window.bpShop.bannerHtml(o) : ''}
 ${window.bpOnlineRcHtml ? bpOnlineRcHtml(o) : ''}

 <div class="rc-meta-strip">
 <div>
 ${bpPOpt('ordine') ? `<div class="rc-order-num">ORDINE #${o.id}</div>` : ''}
 </div>
 <div class="rc-type-box">
 ${parsedNotes.paid ? '<span class="rc-paid-pill" style="display:inline-block;margin-right:6px;background:#067647;color:#fff;border:2px solid #000;border-radius:8px;padding:2px 9px;font-weight:950;font-size:15px;letter-spacing:.5px;-webkit-print-color-adjust:exact;print-color-adjust:exact">✅ PAGATO</span>' : (bpPosDue(o) ? '<span class="rc-pos-pill" style="display:inline-block;margin-right:6px;background:#000;color:#fff;border:2px solid #000;border-radius:8px;padding:2px 9px;font-weight:950;font-size:15px;-webkit-print-color-adjust:exact;print-color-adjust:exact">💳 POS</span>' : '')}<span class="rc-type-pill">${typeLabel}</span>
 </div>
 </div>

 ${allergyHtml}
 ${isConsegna ? delivHtml : timeHeroHtml + custBoxHtml}

 ${idLineHtml}
 ${checkHtml}
 ${window.bpPreFo ? bpPreFo.receipt(items) : ''}
 <div class="rc-items-section">
 <div class="rc-table-head">
 <span>Q.tà & Articolo</span>
 <span>Importo</span>
 </div>
 ${itemsHtml}
 </div>

 ${window.bpPB ? bpPB.receipt(items) : ''}
 ${menuBoxHtml}

 ${parsedNotes.cleanNotes ? `<div class="rc-note-alert">📝 <strong>NOTE ORDINE:</strong> ${esc(parsedNotes.cleanNotes)}</div>` : ''}

 ${(function(){ try{ var g = bpGoSummary(items); return g.length ? '<div class="rc-go" style="margin:6px;border:3px solid #000;padding:5px 8px;color:#000;-webkit-print-color-adjust:exact;print-color-adjust:exact"><div style="background:#000;color:#fff;text-align:center;font-size:13px;font-weight:950;letter-spacing:1px;padding:2px 0;margin:-5px -8px 4px">CONTROLLO BORSA</div><div style="font-size:18px;font-weight:950;line-height:1.3;text-align:center;direction:ltr;unicode-bidi:isolate" dir="ltr">' + g.map(esc).join(' + ') + '</div></div>' : ''; }catch(e){ return ''; } })()}
 <div class="rc-summary-box">
 ${sumHtml}
 <div class="rc-summary-row">
 <span>Totale Articoli:</span>
 <strong>${totalQty} pz</strong>
 </div>
 <div class="rc-summary-row">
 <span>Metodo di Pagamento:</span>
 <strong>${bpPayIcon(payMethod)} ${esc(bpPayTx(o).toUpperCase())}${parsedNotes.paid ? ' · PAGATO' : (bpPosDue(o) ? ' · DA INCASSARE' : '')}</strong>
 </div>
 ${parsedNotes.cashInfo ? `<div class="rc-resto-highlight"><span>💶 CALCOLO RESTO:</span><span>${esc(parsedNotes.cashInfo)}</span></div>` : ''}
 </div>

 <div class="rc-total-bar">
 <span class="rc-tot-label">TOTALE CLIENTE</span>
 <span class="rc-tot-val">${euro(o.total)}</span>
 </div>
 ${parsedNotes.paid ? '<div style="text-align:center;margin-top:4px;background:#067647;color:#fff;border:2px solid #000;border-radius:8px;padding:5px 8px;font-weight:950;font-size:20px;letter-spacing:1px;-webkit-print-color-adjust:exact;print-color-adjust:exact">✅ PAGATO</div>' : (bpPosDue(o) ? '<div class="rc-pos-due" style="text-align:center;margin-top:6px;border:4px double #000;padding:3px;color:#000;-webkit-print-color-adjust:exact;print-color-adjust:exact"><div style="background:#000;color:#fff;font-weight:950;font-size:23px;line-height:1.25;padding:6px 2px">💳 PAGA CON POS</div><div style="font-weight:950;font-size:17px;padding-top:3px">' + (/consegna|domicilio/i.test(String(o.order_type || '')) ? 'PORTA IL POS' : 'DA INCASSARE COL POS') + '</div></div>' : '')}

 ${reviewHtml}
 ${bpPOpt('footer') ? `<div class="rc-footer"><b>${esc(FT.thanks)}</b>${FT.hours ? '<br>' + esc(FT.hours) : ''}${FT.wa ? '<br>WhatsApp ' + esc(FT.wa) : ''}</div>` : ''}
 </div>
 `;
}

/* v96: RIEPILOGO VISIVO (tessere con numeri grandi) - condiviso da ricevuta cliente, comanda cucina, HTML 80mm e ESC/POS */
window.bpVsRowsCust = function(items){
 var rows = [], tot = 0;
 var G = {pizza: [], panino: [], dolce: [], fritto: [], bevanda: [], servizio: []};
 items.forEach(function(i){ var w = {k: 'panino'}; try{ w = bpWorkCat(i); }catch(e){} (G[w.k] || G.panino).push(i); });
 var q = function(a){ return a.reduce(function(n, i){ return n + Number(i.quantity || 1); }, 0); };
 var FP = {total: 0, single: {n: 0}, menu: {n: 0}, pizza: {n: 0}, other: {n: 0}}; try{ FP = bpFriedPlan(items) || FP; }catch(e){}
 var fd = {fri: 0, bib: 0, menu: 0}; try{ fd = bpFryDrink(items) || fd; }catch(e){}
 var BR = {pan: 0, pia: 0}; try{ BR = bpBreadCount(G.panino) || BR; }catch(e){}
 var add = function(ico, lab, n, parts, inv){ if(n > 0){ rows.push({ico: ico, lab: lab, n: n, parts: parts || [], sub: (parts || []).join(' | '), inv: !!inv}); tot += n; } };
 var pz = q(G.pizza), maxi = q(G.pizza.filter(function(i){ return String(i.size || '').toLowerCase() === 'maxi'; }));
 var pzP = []; if(maxi) pzP.push('di cui MAXI ' + maxi); if(FP.pizza && FP.pizza.n) pzP.push('con patatine x' + FP.pizza.n);
 var pzNames = G.pizza.map(function(i){ var nm = splitProductAndMods(i.product_name).baseName; return (Number(i.quantity||1) > 1 ? i.quantity + 'x ' : '') + nm; }).join(' · ');
 if(pzNames) pzP.push(pzNames);
 add('🍕', 'PIZZE', pz, pzP);
 var pn = q(G.panino), bP = []; if(BR.pan) bP.push('Panini ' + BR.pan); if(BR.pia) bP.push('Piadine ' + BR.pia);
 var pnNames = G.panino.map(function(i){ var nm = splitProductAndMods(i.product_name).baseName; return (Number(i.quantity||1) > 1 ? i.quantity + 'x ' : '') + nm; }).join(' · ');
 if(pnNames) bP.push(pnNames);
 add('🥙', 'PANINI/PIADINE', pn, bP);
 add('🍰', 'DOLCI', q(G.dolce));
 var frSep = ((FP.total || 0) - ((FP.pizza && FP.pizza.n) || 0)) || fd.fri || 0, fP = [];
 if(FP.single && FP.single.n) fP.push('singole ' + FP.single.n); if(FP.menu && FP.menu.n) fP.push('menu ' + FP.menu.n); if(FP.other && FP.other.n) fP.push('altri ' + FP.other.n);
 var frNames = G.fritto ? G.fritto.map(function(i){ var nm = splitProductAndMods(i.product_name).baseName; return (Number(i.quantity||1) > 1 ? i.quantity + 'x ' : '') + nm; }).join(' · ') : '';
 if(frNames) fP.push(frNames);
 add('🍟', 'FRITTI', frSep, fP);
 var nBib = Math.max(fd.bib || 0, q(G.bevanda) + (fd.menu || 0));
 add('🥤', 'BEVANDE', nBib, fd.menu ? ['nei menu ' + fd.menu] : []);
 return {rows: rows, total: tot};
};
window.bpVsRowsKit = function(items){
 var rows = [], tot = 0;
 var food = items.filter(function(i){ return !bpIsSvc(i.product_name); });
 var KS = {panino: [], kebabPz: [], dolce: []}; try{ KS = bpKitchenSplit(food) || KS; }catch(e){}
 var q = function(a){ return (a || []).reduce(function(n, i){ return n + Number(i.quantity || 1); }, 0); };
 var FP = {total: 0, single: {n: 0}, menu: {n: 0}, pizza: {n: 0}, other: {n: 0}}; try{ FP = bpFriedPlan(items) || FP; }catch(e){}
 var BR = {pan: 0, pia: 0}; try{ BR = bpBreadCount(KS.panino || []) || BR; }catch(e){}
 var add = function(ico, lab, n, parts, inv){ if(n > 0){ rows.push({ico: ico, lab: lab, n: n, parts: parts || [], sub: (parts || []).join(' | '), inv: !!inv}); tot += n; } };
 var bP = []; if(BR.pan) bP.push('Panini ' + BR.pan); if(BR.pia) bP.push('Piadine ' + BR.pia);
 add('🥙', 'PANINI/PIADINE', q(KS.panino), bP);
 add('🍕', 'PIZZA KEBAB', q(KS.kebabPz));
 var fP = [];
 if(FP.single && FP.single.n) fP.push('singole ' + FP.single.n); if(FP.menu && FP.menu.n) fP.push('menu ' + FP.menu.n); if(FP.pizza && FP.pizza.n) fP.push('su pizza ' + FP.pizza.n); if(FP.other && FP.other.n) fP.push('altri ' + FP.other.n);
 add('🍟', 'FRITTI', FP.total || 0, fP, true);
 add('🍰', 'DOLCI', q(KS.dolce));
 return {rows: rows, total: tot};
};
window.bpVsHtml = function(rows, total, title){
 if(!rows || !rows.length) return '';
 var tiles = rows.map(function(r){
 var names = '';
 if(r.parts && r.parts.length){
 var lines = r.parts.slice(0, 3).map(function(p){ return '   ' + p; });
 names = '<div class="bp-vs-names">' + lines.join('<br>') + '</div>';
 }
 return '<div class="bp-vs-t' + (r.inv ? ' bp-vs-inv' : '') + '"><i>' + r.ico + '</i><b>' + r.n + '</b><span>' + r.lab + '</span>' + names + (r.sub ? '<small>' + r.sub + '</small>' : '') + '</div>';
 }).join('');
 var line = rows.map(function(r){ return r.n + ' ' + r.lab; }).join(' · ');
 return '<div class="bp-vs"><div class="bp-vs-h bp-vs-inv"><span>📋 ' + title + '</span><span>TOTALE <b>' + total + '</b> pz</span></div><div class="bp-vs-g">' + tiles + '</div><div class="bp-vs-line">' + line + '</div></div>';
};

