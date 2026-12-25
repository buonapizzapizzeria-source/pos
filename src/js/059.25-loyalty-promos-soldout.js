/* ================= v56: Promo fedeltà MULTIPLE (giorni, date, premi) · ogni promo: 1 fetta ogni €X di pizza, N fette = premio a scelta ================= */
try{(function(){
var KEY='promo_settings', LS='bp_promo_raw', RAW={promos:[]}, CFG=null, cache={}, ov=null, tm=null, EDIT=null;
var DN=['','Lun','Mar','Mer','Gio','Ven','Sab','Dom'];
function $q(s,r){return (r||document).querySelector(s)}
function pn(v,d){v=Number(v);return v>0?v:d}
function norm(c){c=c||{};var D=/^\d{4}-\d\d-\d\d$/;var o=Object.assign({},c,{id:String(c.id||('p'+Date.now())),name:String(c.name||'Promo fedeltà').slice(0,40),type:String(c.type||'fedelta'),on:!!c.on,from:D.test(c.from||'')?c.from:'',to:D.test(c.to||'')?c.to:'',days:(Array.isArray(c.days)?c.days:[]).map(Number).filter(function(d){return d>=1&&d<=7}),eur:pn(c.eur,5),pts:Math.round(pn(c.pts,5))||5,gifts:(Array.isArray(c.gifts)?c.gifts:((c.type||'fedelta')==='fedelta'?['Margherita','Panino Kebab']:[])).map(function(x){return String(x||'').trim()}).filter(Boolean),gift_ids:(Array.isArray(c.gift_ids)?c.gift_ids.map(String):[]),started_at:/^\d{4}-\d\d-\d\d/.test(String(c.started_at||''))?String(c.started_at):'',from_time:/^\d\d:\d\d$/.test(c.from_time||'')?c.from_time:'',to_time:/^\d\d:\d\d$/.test(c.to_time||'')?c.to_time:'',channels:(Array.isArray(c.channels)?c.channels:[]).map(String).filter(function(x){return ['asporto','consegna','tavolo','online'].indexOf(x)>=0}),stackable:!!c.stackable,repeat:!!c.repeat,priority:Math.round(Number(c.priority))||0,cats:(Array.isArray(c.cats)?c.cats:[]).map(function(x){return String(x||'').trim()}).filter(Boolean),names:(Array.isArray(c.names)?c.names:[]).map(function(x){return String(x||'').trim()}).filter(Boolean),ids:(Array.isArray(c.ids)?c.ids.map(String):[]),pct:Math.max(0,Math.min(100,Number(c.pct)||0)),amt:Math.max(0,Number(c.amt)||0),price:(c.price===''||c.price==null)?'':Math.max(0,Number(c.price)||0),price_maxi:(c.price_maxi===''||c.price_maxi==null)?'':Math.max(0,Number(c.price_maxi)||0),buy:Math.round(Number(c.buy))||2,pay:Math.round(Number(c.pay))||1,min:Math.max(0,Number(c.min)||0)});delete o._act;return o}
function migrate(c){ c=c||{}; if(!Array.isArray(c.promos)) c={promos:(c.eur||c.on!=null)?[Object.assign({id:'p1',name:'Promo fedeltà'},c)]:[]}; return {promos:c.promos.map(norm)}; }
function gk(t){return String(t||'').trim().toLowerCase().replace(/^pizza\s+/,'')}
function giftsOf(p){ var out=[]; (p&&p.gifts||[]).forEach(function(g){ var m=(allMenu||[]).find(function(x){ return gk(x.name)===gk(g); }); if(m&&out.indexOf(m)<0) out.push(m); }); return out; }
function giftItems(){ return giftsOf(CFG); }
function giftLabel(){ var l=giftItems().map(function(m){return m.name}); return l.join(' / ')||'—'; }
function wd(d){ return (d.getDay()+6)%7+1; }
function today(p){ var n=new Date(), d=toLocalDateStr(n); return p.on&&(p.type||'fedelta')==='fedelta'&&!!p.started_at&&(!p.from||d>=p.from)&&(!p.to||d<=p.to)&&(!p.days.length||p.days.indexOf(wd(n))>=0); }
function pick(){ var a=RAW.promos.filter(today)[0]; CFG=a||RAW.promos.filter(function(x){return (x.type||'fedelta')==='fedelta'})[0]||norm({}); CFG._act=!!a; cache={}; }
try{RAW=migrate(JSON.parse(localStorage.getItem(LS)||'null'))}catch(e){RAW=migrate(null)} pick(); window.bpPromoRaw=function(){return RAW};
function active(){ return !!(CFG&&CFG._act); }
async function pull(){
 try{ var r=await sb.from('bp36_data').select('data').eq('key',KEY).maybeSingle();
 if(r&&!r.error&&r.data&&r.data.data&&r.data.data.cfg){ RAW=migrate(r.data.data.cfg); localStorage.setItem(LS,JSON.stringify(RAW)); pick(); } }catch(e){}
 paint();
}
async function push(){
 RAW.promos=RAW.promos.map(function(p){ var g=giftsOf(p); if(g.length) p.gift_ids=g.map(function(m){return String(m.id)}); var ni=menuByNames(p.names); if(ni.length) p.ids=ni.map(function(m){return String(m.id)}); else if(!(p.names||[]).length) p.ids=[]; else if((allMenu||[]).length) p.ids=['__nessuno__']; /* nomi non trovati = la promo non vale per nessun prodotto (mai per tutto il menu) */ return norm(p); });
 try{localStorage.setItem(LS,JSON.stringify(RAW))}catch(e){} pick();
 /* i campi in cima = promo attiva oggi: cosi' funziona anche la funzione SQL vecchia */
 var top=Object.assign({}, CFG, {on:active(), promos:RAW.promos}); delete top._act;
 try{ await sb.from('bp36_data').upsert({key:KEY,data:{cfg:top},updated_at:new Date().toISOString()}); }catch(e){}
 paint();
}
async function stats(phone){
 var k=normalizePhoneKey(phone); if(k.length<6) return null;
 var pend={}, ck=k+'|'+CFG.id+'|'+(CFG.started_at||'')+'|'+(editingOrderId||''), c=cache[ck]; if(c&&Date.now()-c.t<45000) return c.v;
 var s=new Date((CFG.from||'2020-01-01')+'T00:00:00'), e=CFG.to?new Date(CFG.to+'T23:59:59.999'):new Date(Date.now()+864e5);
 var r=await sb.from('orders').select('id,phone,order_type,status,created_at,online_pending').gte('created_at',(CFG.started_at&&new Date(CFG.started_at)>s?new Date(CFG.started_at):s).toISOString()).lte('created_at',e.toISOString()).limit(5000);
 if(r.error) throw r.error;
 var ids=(r.data||[]).filter(function(o){ return normalizePhoneKey(o.phone)===k && !/consegna/i.test(o.order_type||'') && normStatus(o.status)!=='Annullato' && String(o.id)!==String(editingOrderId||''); }).map(function(o){ if(o.online_pending||(CFG.days.length&&CFG.days.indexOf(wd(new Date(o.created_at)))<0)) pend[o.id]=1; return o.id});
 var rows=[]; for(var i=0;i<ids.length;i+=150){ var q=await sb.from('order_items').select('order_id,product_name,line_total,quantity').in('order_id',ids.slice(i,i+150)); if(q.error) throw q.error; rows=rows.concat(q.data||[]); }
 var cat={}; (allMenu||[]).forEach(function(m){ cat[String(m.name||'').trim().toLowerCase()]=m.category||''; });
 var spend=0,gifts=0;
 rows.forEach(function(it){
 var n=String(it.product_name||''); if(/Regalo fedeltà/i.test(n)){ gifts+=Number(it.quantity||1); return; }
 if(bpIsSvc(n)||pend[it.order_id]) return;
 var b=splitPMR(n).baseName, g=cat[String(b).trim().toLowerCase()]||'';
 if(/pizz/i.test(g)||/^pizza\b/i.test(b)) spend+=Number(it.line_total||0);
 });
 var pts=Math.floor(spend/CFG.eur+1e-9), earned=Math.floor(pts/CFG.pts);
 var v={spend:spend,pts:pts,earned:earned,gifts:gifts,avail:Math.max(0,earned-gifts),toNext:(earned+1)*CFG.pts-pts};
 cache[ck]={t:Date.now(),v:v}; return v;
}
function addGift(id){
 var m=giftItems().find(function(x){ return String(x.id)===String(id); });
 if(!m){ alert('Premio non trovato nel menu: controlla i nomi in 🎁 Promo.'); return; }
 if(st55&&st55.avail-giftInCart()<=0) return;
 var key='gift55-'+m.id+'-'+Date.now();
 cart.set(key,{menu_id:m.id,name:m.name,category:m.category||'',baseDesc:m.description||'',size:'Normale',basePrice:0,extraPrice:0,price:0,qty:1,removedIngs:[],addedIngs:[],itemNote:'Regalo fedeltà'});
 renderCart();
}
async function paint(){
 var b=el('loyaltyBox'); if(!b) return; paintStrip();
 if(!active()||/consegna/i.test(el('type').value||'')){ b.innerHTML=''; return; }
 var st=null; try{ st=await stats(el('phone').value); }catch(e){ b.innerHTML='<div class="extra-box">🎁 Fedeltà: impossibile leggere i punti ('+esc(e.message||'errore')+')</div>'; return; }
 if(!st){ b.innerHTML='<div class="extra-box" style="border-color:#16794b">🎁 <b>Promo fedeltà attiva</b> · inserisci il telefono del cliente per vedere i punti</div>'; return; }
 st55=st; st55k=normalizePhoneKey(el('phone').value); paintStrip(); var left=st.avail-giftInCart();
 b.innerHTML=card(st)+'<div class="extra-box" style="border-color:#16794b"><b>🎁 Fedeltà</b> · '+st.pts+' punti ('+euro(st.spend)+' di pizza) · premi guadagnati: '+st.earned+' · usati: '+st.gifts+' · <b>disponibili: '+Math.max(0,left)+'</b>'
 +(left<0?'<div class="notice error" style="margin-top:6px">⚠️ Regali nel carrello oltre i premi disponibili.</div>':'')
 +(left<=0?'<div class="muted">Mancano '+st.toNext+' punti (= '+euro(st.toNext*CFG.eur)+' di pizza) al prossimo premio. I punti di questo ordine si contano dopo il salvataggio.</div>':'')
 +(left>0?'<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:6px">'+(giftItems().map(function(m){return '<button type="button" class="green btn-sm" data-gift55="'+esc(m.id)+'">🎁 '+esc(m.name)+' in regalo</button>'}).join('')||'<span class="muted">Nessun premio trovato nel menu: controlla i nomi in 🎁 Promo.</span>')+'</div>':'')+'</div>';
}
/* v56: carta fedeltà (stesso disegno della pagina online; nome da loyalty.programName) */
(function(){ if(document.getElementById('bplcCss')) return; var c=document.createElement('style'); c.id='bplcCss';
 c.textContent='.bplc{background:linear-gradient(160deg,#3b1e15,#220f09);color:#fff;border-radius:20px;padding:14px 14px 12px;margin:8px 0;box-shadow:0 8px 22px rgba(60,20,5,.28)}'
 +'.bplc small{display:block;font-size:10.5px;letter-spacing:.9px;text-transform:uppercase;opacity:.65;font-weight:700}'
 +'.bplc .lh{display:flex;align-items:center;gap:10px}.bplc .lh img{width:38px;height:38px;border-radius:9px;flex:0 0 auto}'
 +'.bplc .lh>div:nth-child(2){flex:1;min-width:0}.bplc .lh b{font-size:16px;line-height:1.15;display:block}'
 +'.bplc .lt{text-align:right;flex:0 0 auto}.bplc .lt b{font-size:20px;font-variant-numeric:tabular-nums}'
 +'.bplc .lr{display:flex;justify-content:space-between;gap:4px;margin:14px 0 12px}'
 +'.bplc .lr svg{flex:1 1 0;min-width:0;max-width:56px;height:auto;aspect-ratio:1}'
 +'.bplc .lr svg:not(.on){opacity:.22;filter:grayscale(1)}.bplc .lr svg.on{filter:drop-shadow(0 3px 4px rgba(0,0,0,.35))}'
 +'.bplc .lf{display:grid;grid-template-columns:1.3fr .8fr 1fr;gap:8px;padding-top:10px;border-top:1px solid rgba(255,255,255,.12)}'
 +'.bplc .lf b{display:block;font-size:14px;line-height:1.25;margin-top:2px;overflow-wrap:anywhere}'+'.bpls{background:linear-gradient(160deg,#3b1e15,#220f09);color:#fff;border-radius:14px;padding:8px 12px;margin:0 0 8px;display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;font-size:14px}'+'.bpls .r{display:flex;gap:2px}.bpls svg{width:20px;height:20px}.bpls svg:not(.on){opacity:.25;filter:grayscale(1)}'+'.bpls b{font-variant-numeric:tabular-nums}.bpls .pl{color:#8fe3a8;font-weight:800}.bpls .gf{background:#16794b;color:#fff;border:0;border-radius:10px;padding:7px 10px;font-weight:800;font-size:14px}'+'.bpls .ok{background:rgba(22,121,75,.35);border-radius:10px;padding:4px 8px;font-weight:800}.bpls .wr{background:#b42318;border-radius:10px;padding:4px 8px;font-weight:800}.cf-bd .bpls{margin:8px 0}';
 document.head.appendChild(c); })();
var st55=null, st55k='', PZ='<path d="M6 13Q32 3 58 13L32 61Z" fill="#f8c24a"/><path d="M4 9Q32-2 60 9L58 16Q32 7 6 16Z" fill="#d9893b"/><circle cx="23" cy="26" r="5.5" fill="#c0392b"/><circle cx="41" cy="26" r="5.5" fill="#c0392b"/><circle cx="32" cy="41" r="5" fill="#c0392b"/><circle cx="32" cy="21" r="2.6" fill="#2e8b3d"/><circle cx="27" cy="35" r="2" fill="#2e8b3d"/>';
function cartPizza(){ var t=0; cart.forEach(function(v){ if(/Regalo fedeltà/i.test(v.itemNote||'')) return; if(/pizz/i.test(v.category||'')||/^pizza\b/i.test(v.name||'')) t+=Number(v.price||0)*Number(v.qty||1); }); return t; }
function strip(conf){
 if(!active()||/consegna/i.test((el('type')&&el('type').value)||'')) return '';
 var st=st55; if(!st||normalizePhoneKey(el('phone').value)!==st55k) return '<div class="bpls">🎁 Promo fedeltà · scrivi il telefono del cliente per vedere le fette</div>';
 var pts=CFG.pts, cyc=Math.max(0,Math.min(pts,st.pts-st.earned*pts)), r='';
 for(var i=0;i<Math.min(pts,10);i++) r+='<svg class="'+(i<(pts>10?Math.round(cyc/pts*10):cyc)?'on':'')+'" viewBox="0 0 64 64">'+PZ+'</svg>';
 var add=Math.floor((st.spend+cartPizza())/CFG.eur+1e-9)-st.pts, inC=giftInCart(), left=st.avail-inC;
 var h='<div class="bpls"><span class="r">'+r+'</span><b>'+cyc+'/'+pts+'</b>'+(add>0?'<span class="pl">+'+add+' con questo ordine</span>':'');
 if(inC) h+='<span class="ok">🎁 '+inC+' regalo nel carrello ✓</span>';
 if(left<0) h+='<span class="wr">⚠️ regali oltre il disponibile</span>';
 else if(left>0) h+=conf?'<span class="wr">🎁 '+left+' regalo da usare! → ✎ Modifica</span>':giftItems().map(function(m){return '<button type="button" class="gf" data-gift55="'+esc(m.id)+'">🎁 '+esc(m.name)+'</button>'}).join('');
 return h+'</div>';
}
window.bpLoyStrip=function(conf){ try{ return strip(conf); }catch(e){ return ''; } };
function paintStrip(){ var c=el('cart'); if(!c) return; var w=el('bpLoyStrip'); if(!w){ w=document.createElement('div'); w.id='bpLoyStrip'; c.parentNode.insertBefore(w,c); } w.innerHTML=strip(false); }
document.addEventListener('click',function(e){ var g=e.target.closest&&e.target.closest('[data-gift55]'); if(g){ e.preventDefault(); addGift(g.dataset.gift55); } });
function card(st){
 var pts=CFG.pts, cyc=Math.max(0,Math.min(pts,st.pts-st.earned*pts)), n=Math.min(pts,10), on=pts>10?Math.round(cyc/pts*10):cyc, r='';
 for(var i=0;i<n;i++) r+='<svg class="'+(i<on?'on':'')+'" viewBox="0 0 64 64">'+PZ+'</svg>';
 var ic=document.querySelector('link[rel="apple-touch-icon"]'), nm=(el('customer')&&el('customer').value.trim())||'—';
 return '<div class="bplc"><div class="lh"><img alt="" src="'+(ic?ic.href:'')+'"><div><b>'+bpEscHtml(bpLoyaltyName())+'</b><small>بطاقة الولاء</small></div><div class="lt"><small>Fette</small><b>'+cyc+'/'+pts+'</b></div></div>'
  +'<div class="lr">'+r+'</div><div class="lf"><div><small>Premio</small><b>'+esc(giftLabel())+'</b></div><div><small>Mancanti</small><b>'+st.toNext+'</b></div><div><small>Cliente</small><b>'+esc(nm)+'</b></div></div></div>';
}
function sched(ms){ clearTimeout(tm); tm=setTimeout(paint,ms||300); }
bpCartAfter(function(){  if(!cart.size) cache={}; sched(300); });
document.addEventListener('input',function(e){ if(e.target&&(e.target.id==='phone'||e.target.id==='customer')) sched(700); });
document.addEventListener('change',function(e){ if(e.target&&e.target.id==='type') sched(100); });

/* ---------- pannello impostazioni (Responsabile) ---------- */
var TL={fedelta:'🍕 Fedeltà',sconto:'🏷️ Sconto',prezzo:'💶 Prezzo speciale',xy:'🎟️ 2x1 / 3x2',regalo_soglia:'🎁 Regalo sopra soglia'};
 function menuByNames(arr){ var out=[]; (arr||[]).forEach(function(n){ var m=(allMenu||[]).find(function(x){ return gk(x.name)===gk(n); }); if(m&&out.indexOf(m)<0) out.push(m); }); return out; }
 function tgt(p){ var a=[]; if((p.names||[]).length) a.push(p.names.join(', ')); if((p.cats||[]).length) a.push('cat. '+p.cats.join(', ')); return a.length?a.join(' + '):'tutto il menu'; }
 function psum(p){ var t=p.type||'fedelta';
  if(t==='fedelta') return '€'+p.eur+'/fetta · '+p.pts+' fette = '+(p.gifts.join(' / ')||'—');
  if(t==='sconto') return (p.pct>0?'-'+p.pct+'%':'-€'+p.amt+' a pezzo')+' su '+tgt(p);
  if(t==='prezzo') return '€'+p.price+(p.price_maxi!==''&&p.price_maxi!=null?' (Maxi €'+p.price_maxi+')':'')+' su '+tgt(p);
  if(t==='xy') return p.buy+'x'+p.pay+' su '+tgt(p);
  if(t==='regalo_soglia') return 'sopra €'+p.min+' → '+(p.gifts.join(' / ')||'—');
  return ''; }
 function pwhen(p){ var s=[]; s.push(p.days.length?p.days.map(function(d){return DN[d]}).join(' '):'tutti i giorni'); if(p.from||p.to) s.push((p.from||'…')+' → '+(p.to||'…')); if(p.from_time&&p.to_time) s.push(p.from_time+'–'+p.to_time); if(p.channels.length) s.push(p.channels.join('/')); return ' · '+s.join(' · '); }
 function liveNow(p){ if(!p.on) return false; var t=p.type||'fedelta'; if(t==='fedelta') return today(p);
  var n=new Date(), d=toLocalDateStr(n);
  if(p.from&&d<p.from) return false; if(p.to&&d>p.to) return false; if(p.days.length&&p.days.indexOf(wd(n))<0) return false;
  var f=p.from_time, u=p.to_time;
  if(f&&u){ var tm=('0'+n.getHours()).slice(-2)+':'+('0'+n.getMinutes()).slice(-2); if(f<u){ if(tm<f||tm>=u) return false; } else if(f>u){ if(tm<f&&tm>=u) return false; } }
  return true; }
 function numRow(lbl,f,v,st,w){ return '<div class="au-row"><label>'+lbl+'</label><input type="number" data-f="'+f+'" min="0" step="'+(st||'0.5')+'" value="'+(v===''||v==null?'':v)+'" style="width:'+(w||90)+'px"></div>'; }
 function tgtRows(p){ var cats=[]; (allMenu||[]).forEach(function(m){ var c=String(m.category||'').trim(); if(c&&cats.indexOf(c)<0) cats.push(c); });
  return '<div class="au-row"><label>Prodotti (nomi, separati da virgola)</label><input type="text" data-f="names" value="'+esc((p.names||[]).join(', '))+'" style="width:100%"></div>'
   +'<p class="au-note">Trovati nel menu: '+(esc(menuByNames(p.names).map(function(m){return m.name}).join(' / '))||((p.names||[]).length?'⚠️ nessuno':'—'))+'</p>'
   +'<div class="au-row"><label>Categorie (parte del nome, separate da virgola)</label><input type="text" data-f="cats" value="'+esc((p.cats||[]).join(', '))+'" style="width:100%"></div>'
   +'<p class="au-note">Categorie nel menu: '+(esc(cats.join(' · '))||'—')+'. Prodotti e categorie vuoti = tutto il menu.</p>'; }
 function panel(){
 if(typeof BP_ROLE!=='undefined'&&BP_ROLE!=='manager'){ alert('Solo il Responsabile può modificare la promo.'); return; }
 if(!ov){ ov=document.createElement('div'); ov.className='au-ov'; ov.onclick=function(e){ if(e.target===ov) close(); }; document.body.appendChild(ov); }
 var L=RAW.promos, live=L.filter(liveNow).map(function(x){return x.name});
 var h='<div class="au-box bp-promo"><h2>🎁 Promo e offerte</h2><p class="au-note">Puoi avere più promo: fedeltà a fette, sconti, prezzi speciali, 2x1 / 3x2 e regali sopra una soglia. Per la fedeltà vale la <b>prima attiva</b> della lista; le altre offerte valgono insieme, nel rispetto di «Cumulabile» e «Priorità».</p>'
  +'<p class="au-note">'+(live.length?'✅ Adesso attivo: <b>'+live.map(esc).join(' · ')+'</b>':'⏸️ Adesso nessuna promo attiva.')+'</p><div class="au-sec">';
 L.forEach(function(p,i){ var t=p.type||'fedelta'; h+='<div class="au-row pm-item'+(EDIT===i?' sel':'')+'" style="gap:6px"><span style="flex:1"><b>'+(liveNow(p)?'🟢 ':(p.on?'🕓 ':'⏸️ '))+esc(p.name)+'</b><br><small>'+(TL[t]||t)+' · '+esc(psum(p))+esc(pwhen(p))+'</small></span>'
  +'<button type="button" class="btn-sm pm-e" data-pe="'+i+'"><i>✏️</i><span>Modifica</span></button><button type="button" class="btn-sm pm-c" data-pc="'+i+'" title="Duplica"><i>⧉</i><span>Copia</span></button><button type="button" class="btn-sm pm-u" data-pu="'+i+'" title="Su"><i>↑</i><span>Su</span></button><button type="button" class="btn-sm pm-d" data-pd="'+i+'"><i>🗑</i><span>Elimina</span></button></div>'; });
 h+='<div class="au-row pm-new" style="margin-top:8px;gap:6px"><select data-pnt style="flex:1">'+Object.keys(TL).map(function(k){return '<option value="'+k+'">'+TL[k]+'</option>'}).join('')+'</select><button type="button" class="green btn-sm" data-pn>➕ Nuova promo</button></div></div>';
 var p=EDIT!=null&&L[EDIT];
 if(p){ var t=p.type||'fedelta';
  h+='<div class="au-sec pm-edit"><h3 style="margin:0 0 6px">✏️ '+esc(p.name)+'</h3>'
  +'<div class="pm-h">🏷️ Promo</div><div class="au-row"><label>Nome</label><input type="text" data-f="name" value="'+esc(p.name)+'"></div>'
  +'<div class="au-row"><label>Tipo</label><select data-f="type">'+Object.keys(TL).map(function(k){return '<option value="'+k+'"'+(k===t?' selected':'')+'>'+TL[k]+'</option>'}).join('')+'</select></div>';
  if(t==='fedelta') h+='<div class="au-row pm-state'+(p.on&&p.started_at?' on':'')+'" style="flex-wrap:wrap;gap:6px"><label>Stato</label><span style="flex:1">'+(p.on&&p.started_at?'🟢 In corso dal '+new Date(p.started_at).toLocaleString('it-IT',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'⏸️ Non avviata: nessun punto viene contato')+'</span><button type="button" class="green btn-sm" data-pstart>'+(p.on&&p.started_at?'↺ Azzera e riparti da ora':'▶ Avvia prova')+'</button>'+(p.on?'<button type="button" class="btn-sm" data-pstop>⏹ Ferma</button>':'')+'</div>';
  else h+='<div class="au-row"><label>Attiva</label><input type="checkbox" class="au-sw" data-f="on"'+(p.on?' checked':'')+'></div>';
  h+='<div class="pm-h">📅 Quando vale</div><div class="pm-2"><div class="au-row"><label>Dal</label><input type="date" data-f="from" value="'+p.from+'"></div>'
  +'<div class="au-row"><label>Al (incluso)</label><input type="date" data-f="to" value="'+p.to+'"></div>'
  +'</div><div class="au-row pm-chips pm-days"><label>Giorni (vuoto = tutti)</label><span>'+[1,2,3,4,5,6,7].map(function(d){return '<label style="margin-right:6px"><input type="checkbox" data-day="'+d+'"'+(p.days.indexOf(d)>=0?' checked':'')+'> '+DN[d]+'</label>'}).join('')+'</span></div>'
  +'<div class="pm-2"><div class="au-row"><label>Dalle ore</label><input type="time" data-f="from_time" value="'+p.from_time+'"></div>'
  +'<div class="au-row"><label>Alle ore</label><input type="time" data-f="to_time" value="'+p.to_time+'"></div>'
  +'</div><div class="au-row pm-chips pm-ch"><label>Canali (vuoto = tutti)</label><span>'+[['asporto','Ritiro'],['consegna','Consegna'],['tavolo','Tavolo'],['online','Online']].map(function(c){return '<label style="margin-right:6px"><input type="checkbox" data-ch="'+c[0]+'"'+(p.channels.indexOf(c[0])>=0?' checked':'')+'> '+c[1]+'</label>'}).join('')+'</span></div>';
  h+='<div class="pm-h">'+(t==='fedelta'?'🍕 Fette e premi':'🎯 Regole dell’offerta')+'</div>';
  if(t==='fedelta') h+=numRow('€ di pizza per 1 fetta','eur',p.eur)
   +numRow('Fette per 1 premio','pts',p.pts,'1')
   +'<div class="au-row"><label>Premi a scelta (separati da virgola)</label><input type="text" data-f="gifts" value="'+esc(p.gifts.join(', '))+'" style="width:100%"></div>'
   +'<p class="au-note">Trovati nel menu: '+(esc(giftsOf(p).map(function(m){return m.name}).join(' / '))||'⚠️ nessuno')+'</p>';
  if(t==='sconto') h+=numRow('Sconto in % (0 = non usare)','pct',p.pct,'1')+numRow('oppure € di sconto per ogni pezzo','amt',p.amt)+tgtRows(p);
  if(t==='prezzo') h+=numRow('Prezzo speciale € (Normale)','price',p.price)+numRow('Prezzo speciale € (Maxi, facoltativo)','price_maxi',p.price_maxi)+tgtRows(p);
  if(t==='xy') h+=numRow('Prendi (es. 2 per 2x1, 3 per 3x2)','buy',p.buy,'1')+numRow('Paghi (es. 1 per 2x1, 2 per 3x2)','pay',p.pay,'1')+'<p class="au-note">Il pezzo più economico è quello gratis.</p>'+tgtRows(p);
  if(t==='regalo_soglia') h+=numRow('Regalo sopra € (totale ordine)','min',p.min)
   +'<div class="au-row"><label>Ripeti ogni soglia (max 5)</label><input type="checkbox" class="au-sw" data-f="repeat"'+(p.repeat?' checked':'')+'></div>'
   +'<div class="au-row"><label>Regali a scelta (separati da virgola)</label><input type="text" data-f="gifts" value="'+esc(p.gifts.join(', '))+'" style="width:100%"></div>'
   +'<p class="au-note">Trovati nel menu: '+(esc(giftsOf(p).map(function(m){return m.name}).join(' / '))||'⚠️ nessuno')+'</p>';
  h+='<div class="pm-h">⚙️ Combinazione</div><div class="au-row"><label>Cumulabile con altre promo</label><input type="checkbox" class="au-sw" data-f="stackable"'+(p.stackable?' checked':'')+'></div>'
  +numRow('Priorità (più alto = prima)','priority',p.priority,'1')+'</div>'; }
 h+='<div class="pm-foot"><button type="button" class="secondary" data-px style="width:100%;margin-top:10px;padding:12px">💾 Salva e chiudi</button></div></div>';
 var _ob=ov.querySelector('.au-box'), _sc=_ob?_ob.scrollTop:0;
 ov.innerHTML=h;
 if(_sc) ov.querySelector('.au-box').scrollTop=_sc;
 function redo(){ push(); panel(); }
 ov.querySelectorAll('[data-pe]').forEach(function(b){ b.onclick=function(){ EDIT=+b.dataset.pe; panel(); }; });
 ov.querySelectorAll('[data-pc]').forEach(function(b){ b.onclick=function(){ var c=norm(Object.assign({},L[+b.dataset.pc],{id:'p'+Date.now(),name:L[+b.dataset.pc].name+' (copia)',on:false,started_at:''})); L.push(c); EDIT=L.length-1; redo(); }; });
 ov.querySelectorAll('[data-pu]').forEach(function(b){ b.onclick=function(){ var i=+b.dataset.pu; if(i>0){ var t=L[i-1]; L[i-1]=L[i]; L[i]=t; EDIT=null; redo(); } }; });
 ov.querySelectorAll('[data-pd]').forEach(function(b){ b.onclick=function(){ var i=+b.dataset.pd; if(confirm('Eliminare «'+L[i].name+'»?')){ L.splice(i,1); EDIT=null; redo(); } }; });
 var nb=$q('[data-pn]',ov); if(nb) nb.onclick=function(){ var ty=$q('[data-pnt]',ov).value, d={name:'Nuova promo',type:ty,on:false};
  if(ty==='sconto'){ d.name='Nuovo sconto'; d.pct=10; } if(ty==='prezzo') d.name='Prezzo speciale'; if(ty==='xy'){ d.name='2x1'; d.buy=2; d.pay=1; } if(ty==='regalo_soglia'){ d.name='Regalo sopra soglia'; d.min=25; }
  L.push(norm(d)); EDIT=L.length-1; redo(); };
 if(p){ ov.querySelectorAll('[data-f]').forEach(function(e){ e.onchange=function(){ var f=e.dataset.f, v=e.type==='checkbox'?e.checked:e.value; if(f==='gifts'||f==='names'||f==='cats') v=v.split(',');
   if((p.type||'fedelta')==='fedelta'&&(f==='eur'||f==='pts')&&p.on&&p.started_at&&String(p[f])!==String(v)){ if(!confirm('Cambiare questo valore mentre la prova è in corso falserebbe i punti già maturati. Azzerare e ripartire da ora?')){ panel(); return; } p.started_at=new Date().toISOString(); }
   p[f]=v; L[EDIT]=norm(p); redo(); }; });
  ov.querySelectorAll('[data-day]').forEach(function(e){ e.onchange=function(){ p.days=[].slice.call(ov.querySelectorAll('[data-day]:checked')).map(function(x){return +x.dataset.day}); L[EDIT]=norm(p); redo(); }; });
  ov.querySelectorAll('[data-ch]').forEach(function(e){ e.onchange=function(){ p.channels=[].slice.call(ov.querySelectorAll('[data-ch]:checked')).map(function(x){return x.dataset.ch}); L[EDIT]=norm(p); redo(); }; });
  var bs=$q('[data-pstart]',ov); if(bs) bs.onclick=function(){ if(!confirm('Avviare la prova adesso? I punti ripartono da ZERO: contano solo gli ordini fatti da questo momento.')) return; p.on=true; p.started_at=new Date().toISOString(); L[EDIT]=norm(p); redo(); };
  var bx=$q('[data-pstop]',ov); if(bx) bx.onclick=function(){ p.on=false; L[EDIT]=norm(p); redo(); }; }
 $q('[data-px]',ov).onclick=close;
 function close(){ push(); if(ov){ ov.remove(); ov=null; } EDIT=null; }
}
function mountBtn(){
 var bar=$q('#userBar'); if(!bar) return;
 var b=$q('#promoBtn'), isM=(typeof BP_ROLE!=='undefined'&&BP_ROLE==='manager');
 if(!b){ b=document.createElement('button'); b.type='button'; b.id='promoBtn'; b.className='btn-sm'; b.style.cssText='background:#16794b;color:#fff'; b.textContent='🎁 Promo'; b.onclick=panel; bar.insertBefore(b,bar.firstChild); }
 b.style.display=isM?'':'none';
}
/* ---------- report: sconti e regali nel periodo ---------- */
window.bp55Rep=function(v,afterBox){
 var disc=0,nd=0,gifts=0,items=v.items||new Map(),pr={},pg=0;
 v.orders.forEach(function(o){
 if(normStatus(o.status)==='Annullato') return; var hasD=false;
 (items.get(o.id)||[]).forEach(function(it){
 var n=String(it.product_name||'');
 if(/^Sconto manuale/.test(n)){ disc+=Math.abs(Number(it.line_total||0)); hasD=true; }
 else if(/^Sconto promo/i.test(n)){ var k=n.replace(/^Sconto promo:?\s*/i,'').trim()||'Promo', q=pr[k]||(pr[k]={s:0,o:{}}); q.s+=Math.abs(Number(it.line_total||0)); q.o[o.id]=1; }
 else if(/Regalo promo/i.test(n)) pg+=Number(it.quantity||1);
 else if(/Regalo fedeltà/i.test(n)) gifts+=Number(it.quantity||1);
 }); if(hasD) nd++;
 });
 var pk=Object.keys(pr);
 if(!disc&&!gifts&&!pk.length&&!pg) return;
 if(disc||gifts){
 var d=document.createElement('div'); d.className='rp-panel';
 d.innerHTML='<h3>🏷️ Sconti e regali fedeltà</h3><div class="rp-kpis"><div class="rp-kpi"><div class="rp-k-l">Sconti concessi</div><div class="rp-k-v" style="color:#b42318">− '+euro(disc)+'</div><span>'+nd+' ordini</span></div>'
 +'<div class="rp-kpi"><div class="rp-k-l">🎁 Premi in regalo</div><div class="rp-k-v">'+gifts+'</div><span>incasso € 0, costo ricetta incluso nell\'utile</span></div></div>'
 +'<div class="rp-muted" style="margin-top:8px">Incassi, cassa e margine lordo sono già al netto degli sconti. L\'utile per prodotto sopra è sui prezzi di listino: sottrai gli sconti per l\'utile reale.</div>';
 afterBox.insertAdjacentElement('afterend',d); afterBox=d;
 }
 if(pk.length||pg){
 var tot=0,ord=0; pk.forEach(function(k){ tot+=pr[k].s; });
 var d2=document.createElement('div'); d2.className='rp-panel';
 d2.innerHTML='<h3>🎁 Promo usate nel periodo</h3>'
 +(pk.length?'<div class="rp-kpis"><div class="rp-kpi"><div class="rp-k-l">Sconti promo</div><div class="rp-k-v" style="color:#b42318">− '+euro(tot)+'</div><span>'+pk.length+' promo</span></div>'
 +'<div class="rp-kpi"><div class="rp-k-l">🎁 Regali promo</div><div class="rp-k-v">'+pg+'</div><span>incasso € 0</span></div></div>'
 +'<table style="width:100%;margin-top:8px;border-collapse:collapse;font-size:14px"><tr style="text-align:left"><th>Promo</th><th style="text-align:right">Ordini</th><th style="text-align:right">Sconto</th></tr>'
 +pk.sort(function(a,b){return pr[b].s-pr[a].s}).map(function(k){ return '<tr><td>'+esc(k)+'</td><td style="text-align:right">'+Object.keys(pr[k].o).length+'</td><td style="text-align:right">− '+euro(pr[k].s)+'</td></tr>'; }).join('')+'</table>'
 :'<div class="rp-kpis"><div class="rp-kpi"><div class="rp-k-l">🎁 Regali promo</div><div class="rp-k-v">'+pg+'</div><span>incasso € 0</span></div></div>')
 +'<div class="rp-muted" style="margin-top:8px">Conteggio dalle righe «Sconto promo» e «Regalo promo» degli ordini del periodo (annullati esclusi).</div>';
 afterBox.insertAdjacentElement('afterend',d2);
 }
};
var _ar=bpApplyRole; bpApplyRole=function(){ var r=_ar.apply(this,arguments); try{mountBtn()}catch(e){} return r; };
/* b38.144: لو الدخول حصل قبل ما السكريبت ده يتحمّل، ركّب الزرار دلوقتي (قبل الكشف) بدل ما يستنى bpSlow2 */
try{ if(window.__bpShowAppRan) mountBtn(); else document.addEventListener('DOMContentLoaded',function(){ try{ if(window.__bpShowAppRan) mountBtn(); }catch(e){} }); }catch(e){}
var inited=false;
bpSlow2(function(){
 var a=$q('#app'); if(!a||a.classList.contains('hidden')) return;
 mountBtn();
 if(!inited&&typeof sb!=='undefined'&&sb){ inited=true; pull(); try{ sb.channel('bp-promo').on('postgres_changes',{event:'*',schema:'public',table:'bp36_data',filter:'key=eq.'+KEY},function(){pull()}).subscribe(); }catch(e){} }
},1500);
})()}catch(e){console.error('[bp] v55 promo',e)}
/* ================= v57: promo (sconto, prezzo speciale, 2x1, regalo sopra soglia) applicate nel carrello: calcolo del SERVER (promo_preview) ================= */
try{(function(){
var PV=null, SIG='', TM=0, REQ=0, PEND=false;
function r2(n){ return Math.round(Number(n||0)*100)/100; }
function lns(){ var a=[]; cart.forEach(function(v){ if(/regalo (fedelt|promo)/i.test(v.itemNote||'')) return; a.push({id:v.menu_id!=null?String(v.menu_id):'',qty:Number(v.qty||1),size:v.size==='Maxi'?'Maxi':'Normale',unit:Number(v.price||0),cat:v.category||null,name:v.name||''}); }); return a; }
function pty(){ return String((el('type')&&el('type').value)||'Asporto'); }
function sched(){
 var ls=lns();
 if(!ls.length){ PV=null; SIG=''; PEND=false; clearTimeout(TM); return; }
 var sig=JSON.stringify([ls,pty()]); if(sig===SIG) return;
 SIG=sig; PEND=true; clearTimeout(TM); TM=setTimeout(run,250);
}
async function run(){
 var my=++REQ, ls=lns(), ty=pty(), res=null;
 try{ var r=await sb.rpc('promo_preview',{p_lines:ls,p_type:ty,p_channel:ty.toLowerCase()}); if(!r.error&&r.data) res=r.data; else if(r.error) console.warn('[bp] promo_preview',r.error.message); }catch(e){ console.warn('[bp] promo_preview',e); }
 if(my!==REQ) return;
 PV=res; PEND=false;
 try{ renderCart(); }catch(e){}
}
window.bpPromoEnsure=async function(){
 var ls=lns(); if(!ls.length) return;
 var sig=JSON.stringify([ls,pty()]);
 if(sig===SIG && !PEND) return;
 clearTimeout(TM); SIG=sig; PEND=true; await run();
};
window.bpPromoDisc=function(){ var d=PV?r2(PV.discount):0; if(!(d>0)||!cart.size) return 0; return Math.min(d, getItemsSubtotal()); };
function plabel(n){ return String(n||'Promo').replace(/^\s*Sconto promo:?\s*/i,'')||'Promo'; }
window.bpPromoRows=function(){
 var out=[]; if(!(window.bpPromoDisc()>0)) return out;
 (PV.discount_lines||[]).forEach(function(l){
  var p=Number(l.price||0); if(!(p<0)) p=-Math.abs(p); if(!p) return;
  var nm=String(l.name||'Promo'); if(!/^Sconto promo/i.test(nm)) nm='Sconto promo: '+nm;
  nm=nm.replace(/[()]/g,'');
  out.push({product_name:nm, size:'Promo', quantity:1, unit_price:p, line_total:p});
 });
 return out;
};
window.bpPromoRowsHtml=function(){
 return (PV&&PV.discount_lines||[]).map(function(l){ var p=Math.abs(Number(l.price||0)); return p?'<div class="subtotals-row"><span>🏷️ Promo '+esc(plabel(l.name))+':</span><span>− '+euro(p)+'</span></div>':''; }).join('');
};
function gInCart(){ var a=[]; cart.forEach(function(v){ if(/regalo promo/i.test(v.itemNote||'')) for(var i=0;i<Number(v.qty||1);i++) a.push({promo:v._pg||'',id:String(v.menu_id)}); }); return a; }
window.bpPromoMetaOf=function(){
 if(!PV) return null; var g=gInCart();
 if(!(Number(PV.discount)>0) && !g.length) return null;
 return {applied:PV.applied||[], discount:r2(PV.discount), gifts:g};
};
window.bpPromoMetaSave=function(id,meta){
 try{ if(!meta||!id||String(id).indexOf('OFF-')===0) return; var q=sb.from('orders').update({promo_applied:meta}).eq('id',id); if(q&&q.then) q.then(function(r){ if(r&&r.error) console.warn('[bp] promo_applied',r.error.message); },function(){}); }catch(e){}
};
function pname(id){ try{ var p=(window.bpPromoRaw?window.bpPromoRaw().promos:[]).filter(function(x){return String(x.id)===String(id)})[0]; return p?p.name:'Promo'; }catch(e){ return 'Promo'; } }
function paint(){
 var c=el('cart'); if(!c) return; var w=el('bpPromoStrip');
 if(!w){ w=document.createElement('div'); w.id='bpPromoStrip'; c.parentNode.insertBefore(w,c); }
 if(!cart.size||!PV){ w.innerHTML=''; return; }
 var h='', cart_g=gInCart();
 (PV.discount_lines||[]).forEach(function(l){ var p=Math.abs(Number(l.price||0)); if(p) h+='<div class="bpls" style="background:linear-gradient(160deg,#7a2e0e,#4a1a06)">🏷️ <b>'+esc(plabel(l.name))+'</b><span class="pl">− '+euro(p)+'</span></div>'; });
 var gl=PV.gifts||[], tot=0;
 gl.forEach(function(g,gi){
  var q=Number(g.qty||1); tot+=q;
  var have=cart_g.filter(function(x){ return String(x.promo)===String(g.promo_id) || (!x.promo&&gi===0); }).length, left=q-have;
  h+='<div class="bpls" style="background:linear-gradient(160deg,#16794b,#0f5132)">🎁 <b>'+esc(pname(g.promo_id))+'</b>'+(have?'<span class="ok">'+have+'/'+q+' regalo nel carrello ✓</span>':'');
  if(left>0) h+=(g.options||[]).map(function(o){ return '<button type="button" class="gf" style="background:#fff;color:#0f5132" data-pgift="'+esc(g.promo_id)+'" data-pid="'+esc(o.id)+'">🎁 '+esc(o.name)+'</button>'; }).join('');
  h+='</div>';
 });
 if(cart_g.length>tot) h+='<div class="bpls" style="background:#b42318">⚠️ Regali promo nel carrello oltre il disponibile: togli il regalo.</div>';
 w.innerHTML=h;
}
document.addEventListener('click',function(e){
 var g=e.target.closest&&e.target.closest('[data-pgift]'); if(!g) return; e.preventDefault();
 var pid=g.dataset.pgift, mid=g.dataset.pid, m=(allMenu||[]).find(function(x){ return String(x.id)===String(mid); }); if(!m) return;
 var gl=(PV&&PV.gifts||[]).filter(function(x){ return String(x.promo_id)===String(pid); })[0]; if(!gl) return;
 if(gInCart().filter(function(x){ return String(x.promo)===String(pid); }).length>=Number(gl.qty||1)) return;
 cart.set('pgift-'+m.id+'-'+Date.now(),{menu_id:m.id,name:m.name,category:m.category||'',baseDesc:m.description||'',size:'Normale',basePrice:0,extraPrice:0,price:0,qty:1,removedIngs:[],addedIngs:[],itemNote:'Regalo promo',_pg:pid});
 renderCart();
});
bpCartAfter(function(){  try{ sched(); paint(); }catch(e){} });
document.addEventListener('change',function(e){ if(e.target&&e.target.id==='type'){ try{ sched(); }catch(x){} } });
})()}catch(e){console.error('[bp] v57 promo cart',e)}


/* --- bpV58 --- */

/* ===== POS · v58 · Esauriti = SOLO INGREDIENTI · avvisi prima di cambiare/rifiutare · niente doppioni · editor traduzioni menu ===== */
try{(function(){
if(window.__bpV58) return; window.__bpV58 = 1;
var LS_OFF = 'bp_ing_off', KEY_OFF = 'ing_off', LS_TR = 'bp_menu_ar', KEY_TR = 'menu_ar';
function $(s, r){ return (r || document).querySelector(s); }
function W(e){ try{ bpWarn(e); }catch(_){ try{ console.warn(e); }catch(__){} } }
function S(f){ try{ return f(); }catch(e){ W(e); } }
function X(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function vib(p){ try{ navigator.vibrate && navigator.vibrate(p || 12); }catch(e){} }
function cap(s){ s = String(s || '').trim(); return s.charAt(0).toUpperCase() + s.slice(1); }

/* ---------- chiave canonica: stesso ingrediente = stessa chiave (maiuscole, accenti, plurale) ---------- */
var ALIAS = {pomodori:'pomodoro', pomodorini:'pomodorino', peperoni:'peperone', zucchine:'zucchina', melanzane:'melanzana', olive:'oliva',
 carciofi:'carciofo', funghi:'fungo', champignon:'fungo', cipolle:'cipolla', uova:'uovo', acciughe:'acciuga', alici:'acciuga',
 gamberetti:'gamberetto', gamberi:'gambero', patate:'patata', carote:'carota', capperi:'cappero', wuerstel:'wurstel',
 fiordilatte:'fior di latte', 'mozzarella fior di latte':'fior di latte', 'mozzarella fiordilatte':'fior di latte',
 melanzana:'melanzana', 'salsa di pomodoro':'salsa pomodoro', passata:'salsa pomodoro', 'prosciutto':'prosciutto cotto',
 'cotto':'prosciutto cotto', 'crudo':'prosciutto crudo', 'salamino piccante':'salame piccante', 'salame':'salame piccante'};
function canon(s){
 var k = String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\u0600-\u06ff\s]/g, ' ').replace(/\s+/g, ' ').trim();
 return ALIAS[k] || k;
}
function dedupe(arr){
 var seen = {}, out = [];
 (arr || []).forEach(function(x){ var t = String(x == null ? '' : x).trim(); if(!t) return; var k = canon(t); if(seen[k]) return; seen[k] = 1; out.push(t); });
 return out;
}
/* niente doppioni ovunque si leggono/scrivono gli ingredienti */
S(function(){
 var _pi = parseIngredients; parseIngredients = function(d){ return dedupe(_pi.call(this, d)); };
 var _fi = formatIngredients; formatIngredients = function(a){ return _fi.call(this, dedupe(a || [])); };
 if(typeof bpAddKnownIngLayer === 'function') bpAddKnownIngLayer(30, function(next){ return dedupe(next()); });
 else console.error('[bp] bpAddKnownIngLayer mancante: niente doppioni non attivo');
});

/* ---------- stato: ingredienti esauriti (locale + condiviso su Supabase bp36_data) ---------- */
var OFF = {}, shared = false, sheetOpen = false;
try{ OFF = JSON.parse(localStorage.getItem(LS_OFF) || '{}') || {}; }catch(e){ OFF = {}; }
function saveLocal(){ try{ localStorage.setItem(LS_OFF, JSON.stringify(OFF)); }catch(e){} }
function haveSb(){ try{ return typeof sb !== 'undefined' && sb; }catch(e){ return false; } }
async function pull(){
 if(!haveSb()) return;
 try{
 var r = await sb.from('bp36_data').select('data').eq('key', KEY_OFF).maybeSingle();
 if(r && !r.error){ shared = true;
 if(r.data && r.data.data && r.data.data.off && typeof r.data.data.off === 'object'){ OFF = r.data.data.off; saveLocal(); }
 refreshAll();
 } else shared = false;
 }catch(e){ shared = false; }
}
async function push(k){
 saveLocal();
 if(!haveSb()) return;
 try{ var g = await sb.from('bp36_data').select('data').eq('key', KEY_OFF).maybeSingle(); if(g && !g.error && g.data && g.data.data && g.data.data.off){ var z = Object.assign({}, g.data.data.off); [].concat(k || []).forEach(function(x){ if(OFF[x]) z[x] = OFF[x]; else delete z[x]; }); OFF = z; saveLocal(); }
 var r = await sb.from('bp36_data').upsert({key: KEY_OFF, data: {off: OFF}, updated_at: new Date().toISOString()}); shared = !(r && r.error); }catch(e){ shared = false; }
 S(drawSheet);
}
function isOff(name){ return !!OFF[canon(name)]; }
window.bpProdIsOff = function(n){ return !!prodOffHit(n); }; window.bpIngIsOff = isOff; window.bpOff = {own: function(n){ return !!OFF[pk(n)]; }, set: setProd, ing: setOff, open: openSheet}; /* b38.478 */ /* b38.54: usato dal cambio ingrediente gratuito */
function offList(){ return Object.keys(OFF).map(function(k){ return {k: k, n: OFF[k].n}; }).sort(function(a, b){ return a.n.localeCompare(b.n); }); }
function setOff(name, val){
 var k = canon(name); if(!k) return false;
 if(val){ if(OFF[k]) return false; OFF[k] = {n: cap(name), t: Date.now()}; }
 else { if(!OFF[k]) return false; delete OFF[k]; }
 push(k); refreshAll(); return true;
}
function usedIn(key){
 var out = [];
 (allMenu || []).forEach(function(p){ if(parseIngredients(p.description).some(function(i){ return canon(i) === key; })) out.push(p.name); });
 return out;
}
/* b38.125: prodotti interi esauriti (fritti, bibite, qualsiasi cosa): chiave «p:nome», nessuna collisione con gli ingredienti */
function pk(name){ return 'p:' + canon(name); }
function setProd(name, val){
 var k = pk(name); if(k === 'p:') return false;
 if(val){ if(OFF[k]) return false; OFF[k] = {n: cap(name), t: Date.now(), p: 1}; }
 else { if(!OFF[k]) return false; delete OFF[k]; }
 push(k); refreshAll(); return true;
}
function prodOffHit(name){
 var b = ' ' + canon(name) + ' '; if(b.trim() === '') return null;
 var ks = Object.keys(OFF);
 for(var i = 0; i < ks.length; i++){ var k = ks[i]; if(k.indexOf('p:') !== 0) continue; var c = k.slice(2); if(c && b.indexOf(' ' + c + ' ') >= 0) return {name: OFF[k].n, key: k}; }
 return null;
}
function wholeIssues(names, src){
 var out = [], seen = {};
 names.forEach(function(n){ var h = prodOffHit(n); if(h && !seen[h.key]){ seen[h.key] = 1; out.push({name: h.name, key: h.key, extra: false, src: src, whole: true}); } });
 return out;
}
function allIngs(){
 var map = {};
 (allMenu || []).forEach(function(p){ parseIngredients(p.description).forEach(function(i){ var k = canon(i); if(!k) return; if(!map[k]) map[k] = {n: cap(i), c: 0}; map[k].c++; }); });
 S(function(){ getAllKnownIngredients().forEach(function(i){ var k = canon(i); if(k && !map[k]) map[k] = {n: cap(i), c: 0}; }); });
 Object.keys(OFF).forEach(function(k){ if(k.indexOf('p:') === 0) return; if(!map[k]) map[k] = {n: OFF[k].n, c: 0}; });
 return map;
}

/* ---------- stile ---------- */
var css = document.createElement('style'); css.id = 'bp58-css';
css.textContent =
'.bp58-ov{position:fixed;inset:0;background:#0009;z-index:2147483600;display:none;align-items:flex-end;justify-content:center}.bp58-ov.on{display:flex}' +
'.bp58-sh{background:#fff;color:#101828;width:100%;max-width:600px;max-height:90vh;border-radius:18px 18px 0 0;display:flex;flex-direction:column;padding:12px 12px calc(12px + env(safe-area-inset-bottom));gap:8px;overflow:hidden}' +
'.bp58-h{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:17px}.bp58-h button{background:#f2f4f7;color:#344054;border:0;border-radius:10px;padding:6px 12px;font-weight:900}' +
'.bp58-sh input[type=search],.bp58-sh input[type=text]{min-height:44px;border-radius:12px;border:2px solid #d0d5dd;padding:0 12px;width:100%}' +
'.bp58-note{font-size:12.5px;color:#667085}.bp58-sec{font-size:13px;font-weight:900;margin:4px 0 0}' +
'.bp58-chips{display:flex;flex-wrap:wrap;gap:6px}.bp58-chip{background:#fef3f2;color:#b42318;border:1.5px solid #fda29b;border-radius:99px;padding:6px 12px;font-weight:850;font-size:13px}' +
'.bp58-grid{overflow:auto;display:grid;gap:6px;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));padding-bottom:6px}' +
'.bp58-grid button{min-height:48px;border-radius:12px;border:2px solid #abefc6;background:#ecfdf3;font-weight:850;text-align:start;padding:6px 10px;color:#067647}.bp58-grid button.off{border-color:#fda29b;background:#fef3f2;color:#b42318}.bp58-grid small{display:block;font-weight:700;opacity:.75}' +
'.bp58-tabs{display:flex;gap:6px}.bp58-tabs button{flex:1;border:2px solid #d0d5dd;background:#fff;color:#344054;border-radius:12px;font-weight:900;padding:10px 6px;font-size:14px}.bp58-tabs button.on{background:#101828;color:#fff;border-color:#101828}' +
'.bp58-cats{display:none;gap:6px;overflow-x:auto;padding-bottom:2px}.bp58-cats button{flex:none;border:2px solid #d0d5dd;background:#fff;color:#344054;border-radius:99px;font-weight:850;padding:7px 13px;font-size:13px}.bp58-cats button.on{background:#b42318;border-color:#b42318;color:#fff}' +
'#bp58Sheet .bp58-sh{overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;touch-action:pan-y;-webkit-overflow-scrolling:touch}#bp58Sheet .bp58-sh>*{flex:none}#bp58Sheet .bp58-grid{overflow:visible;max-height:none}#bp58Sheet .bp58-h{position:sticky;top:-12px;background:#fff;z-index:3;padding:14px 0 10px;margin-top:-6px;box-shadow:0 6px 8px -6px #0003}#bp58Sheet .bp58-cats{min-height:46px}' +
'#bp58Pick{display:none}.bp58-pkv #bp58Pick{display:flex}#bp58Pick{position:fixed;inset:0;z-index:9;background:#000a;align-items:center;justify-content:center;padding:14px}.bp58-pop{background:#fff;color:#101828;width:100%;max-width:480px;max-height:78vh;overflow-y:auto;border-radius:22px;padding:14px 14px 16px;box-shadow:0 20px 60px #0008;animation:bp58pop .18s ease-out;-webkit-overflow-scrolling:touch}@keyframes bp58pop{from{transform:translateY(14px) scale(.97);opacity:0}to{transform:none;opacity:1}}.bp58-phead{display:flex;align-items:center;justify-content:space-between;gap:8px}' +
'.bp58-back{border:0;background:#f2f4f7;border-radius:10px;padding:9px 14px;font-weight:900;color:#344054}.bp58-ptitle{font-size:21px;font-weight:900;margin:2px 0 10px}' +
'.bp58-whole{display:block;width:100%;min-height:62px;border-radius:14px;border:2px solid #fda29b;background:#fef3f2;color:#b42318;font-weight:900;font-size:17px;margin-bottom:12px}.bp58-whole.off{border-color:#abefc6;background:#ecfdf3;color:#067647}' +
'.bp58-pgrid{margin-top:6px}.bp58-done{display:block;width:100%;min-height:52px;border-radius:14px;border:0;background:#101828;color:#fff;font-weight:900;font-size:16px;margin-top:14px}' +
'.bp58-add{display:flex;gap:6px}.bp58-add button{border-radius:12px;font-weight:900;padding:0 14px;background:#b42318;color:#fff;border:0}' +
'.bp58-it{border:2px solid #fda29b;background:#fef3f2;border-radius:14px;padding:10px;margin:8px 0}.bp58-it b{font-size:15px}' +
'.bp58-ing{margin-top:8px;padding-top:8px;border-top:1px dashed #fda29b}.bp58-ing>div{font-weight:900;color:#b42318;margin-bottom:6px}' +
'.bp58-btns{display:flex;flex-wrap:wrap;gap:6px}.bp58-btns button{border-radius:10px;font-weight:850;padding:8px 10px;font-size:13px;border:0}' +
'.bp58-b1{background:#b54708;color:#fff}.bp58-b2{background:#175cd3;color:#fff}.bp58-b3{background:#16794b;color:#fff}.bp58-b4{background:#eceff3;color:#344054}' +
'.bp58-warn{margin-top:6px;border:1.5px solid #fda29b;background:#fef3f2;color:#b42318;border-radius:10px;padding:6px 8px;font-size:12.5px;font-weight:800;display:flex;gap:6px;align-items:center;flex-wrap:wrap}.bp58-warn button{background:#b42318;color:#fff;border:0;border-radius:8px;padding:4px 10px;font-weight:900;font-size:12px}' +
'.bp58-okline{margin-top:6px;font-size:12px;color:#667085;font-weight:700}' +
'.bp58-toast{position:fixed;left:10px;right:10px;top:calc(10px + env(safe-area-inset-top));z-index:2147483640;max-width:560px;margin:0 auto;background:#101828;color:#fff;border-radius:14px;padding:10px 14px;font-weight:800;font-size:14px;display:none;box-shadow:0 8px 24px #0006}.bp58-toast.bad{background:#b42318}' +
'.p-ing-pill[data-bp58off]{background:#fee4e2!important;color:#b42318!important;border:1px solid #fda29b!important;font-weight:900}' +
'.bp58-tr{display:grid;grid-template-columns:1fr 1fr;gap:6px;align-items:center;padding:4px 0;border-bottom:1px solid #eef0f3}.bp58-tr span{font-weight:800;font-size:13px;word-break:break-word}.bp58-tr input{min-height:38px!important;direction:rtl;text-align:right;font-family:inherit}.bp58-tr.todo input{border-color:#f79009!important;background:#fffaeb}' +
'#bp58TrBtn{background:#14213d;color:#fff}' +
'body.dark-mode .bp58-sh{background:#131c2e;color:#e5e7eb}body.dark-mode .bp58-sh input{background:#0b1220;color:#e5e7eb}body.dark-mode .bp58-it{background:#2a1413}';
document.head.appendChild(css);

var tEl = null, tT = 0;
function toast(m, bad){
 if(!tEl){ tEl = document.createElement('div'); tEl.className = 'bp58-toast'; document.body.appendChild(tEl); }
 tEl.textContent = m; tEl.classList.toggle('bad', !!bad); tEl.style.display = 'block';
 clearTimeout(tT); tT = setTimeout(function(){ tEl.style.display = 'none'; }, 5200);
}
function mkOv(id){
 var o = document.getElementById(id);
 if(!o){ o = document.createElement('div'); o.id = id; o.className = 'bp58-ov'; document.body.appendChild(o); }
 return o;
}

/* ---------- schermata: ingredienti esauriti ---------- */
var tab = 'ing', pcat = null, pick = null, rare = false;
/* b38.514: شكل البرنامج الجديد، صور، ولغتين */
function L(a, b){ return window.bpL ? bpL(a, b) : a; }
function PH(n, m){ var h = ''; try{ h = (m && window.bpPicM ? bpPicM(n) : '') || (window.bpPic ? bpPic(n) : ''); }catch(e){} return '<span class="ph">' + (h || '<i>' + X(String(n).trim().charAt(0).toUpperCase()) + '</i>') + '</span>'; }
function RW(of, attrs, n, sub, m){ return '<button type="button" class="' + (of ? 'off' : '') + '" aria-pressed="' + of + '" ' + attrs + '>' + PH(n, m) + '<span class="tx"><b><bdi>' + X(n) + '</bdi></b><small>' + (of ? L('Finito', 'خلص') : sub || '') + '</small></span><s></s></button>'; }
var NOING = /^(ben cott[ao]|poco cott[ao]|tagliat[ao]|\d+ pezzi|(panino|piadina|pizza|menu|impasto|bibita)\b.*)$/i;
function menuCats(){ var seen = {}, a = []; (allMenu || []).forEach(function(p){ var c = p.category; if(c && !seen[c]){ seen[c] = 1; a.push(c); } }); try{ a = bpSortCats(a); }catch(e){} return a; }
function defCat(){ var a = menuCats(); for(var i = 0; i < a.length; i++){ if(/fritt|bevand|bibit|contorn|dolc|birr|vin|acqua|antipast|snack/i.test(a[i])) return a[i]; } return 'Tutti'; }
function nProd(){ return Object.keys(OFF).filter(function(k){ return k.indexOf('p:') === 0; }).length; }
function drawPick(){
 var p = findProd(pick), box = $('#bp58Pick'); if(!p){ pick = null; return; }
 var pkk = pk(p.name), of = !!OFF[pkk], ings = parseIngredients(p.description);
 box.innerHTML = '<div class="bp58-pop"><div class="bp58-phead"><div class="bp58-ptitle">' + X(p.name) + '</div><button type="button" class="bp58-back" data-pback>✕</button></div>' +
 '<button type="button" class="bp58-whole' + (of ? ' off' : '') + '" data-pk="' + X(pkk) + '" data-n="' + X(p.name) + '">' + (of ? L('Rimettilo disponibile', 'رجّعه متاح') : L('È finito tutto', 'خلص كله')) + '</button>' +
 (ings.length ? '<div class="bp58-sec">' + L('Oppure manca solo un ingrediente', 'أو ناقص مكوّن واحد بس') + '</div><div class="bp58-grid bp58-pgrid">' + ings.map(function(i){
 var k = canon(i), io = !!OFF[k];
 return RW(io, 'data-k="' + X(k) + '"', cap(i));
 }).join('') + '</div>' : '') +
 '<button type="button" class="bp58-done" data-pback>' + L('Fatto', 'تمام') + '</button></div>';
}
function drawSheet(){
 var o = $('#bp58Sheet'); if(!o || !o.classList.contains('on')) return;
 var sh = o.firstChild; if(sh) sh.classList.toggle('bp58-pkv', !!pick);
 if(pick){ drawPick(); }
 var qEl = $('#bp58Q'), q = qEl ? canon(qEl.value) : '';
 var offs = offList(), np = nProd(), ni = offs.length - np;
 $('#bp58OffChips').innerHTML = offs.length
 ? '<div class="now"><h3><b>' + offs.length + '</b> ' + L(offs.length > 1 ? 'cose finite adesso' : 'cosa finita adesso', 'حاجة خلصانة دلوقتي') + '<button type="button" class="hp" data-all>' + L('Riattiva tutti', 'رجّع الكل') + '</button></h3><div>' + offs.map(function(x){ return '<button type="button" class="bp58-chip" data-k="' + X(x.k) + '">' + PH(x.n, x.k.indexOf('p:') === 0) + '<bdi>' + X(x.n) + '</bdi><u>✕</u></button>'; }).join('') + '</div></div>'
 : '<div class="now ok">✓ ' + L('C’è tutto, non manca niente', 'كله موجود، مفيش حاجة ناقصة') + '</div>';
 o.setAttribute('data-noar', '1'); sh.dir = L('ltr', 'rtl'); $('#bp58Ti').textContent = L('Esauriti', 'خلص من عندنا'); $('#bp58Q').placeholder = L('Cerca', 'دوّر'); $('.bp58-add [data-add]', o).textContent = L('Aggiungi', 'ضيف');
 $('#bp58Tabs').innerHTML = '<button type="button" data-tab="ing"' + (tab === 'ing' ? ' class="on"' : '') + '>' + L('Ingredienti', 'المكونات') + (ni ? ' <b>' + ni + '</b>' : '') + '</button>' +
 '<button type="button" data-tab="prod"' + (tab === 'prod' ? ' class="on"' : '') + '>' + L('Prodotti', 'الأصناف') + (np ? ' <b>' + np + '</b>' : '') + '</button>';
 var inp = $('#bp58New'); if(inp) inp.placeholder = L('Non è in lista? Scrivilo', 'مش في القايمة؟ اكتبه');
 $('#bp58Note').textContent = L('Tocca quello che è finito: ti avviso se qualcuno lo ordina.', 'دوس على اللي خلص، وهنبّهك لو حد طلبه.');
 var cats = $('#bp58Cats');
 if(tab === 'prod'){
 var all = menuCats(); if(!pcat) pcat = defCat();
 cats.style.display = 'flex';
 cats.innerHTML = ['Tutti'].concat(all).map(function(c){ return '<button type="button" data-cat="' + X(c) + '"' + (c === pcat ? ' class="on"' : '') + '>' + (c === 'Tutti' ? L('Tutti', 'الكل') : X(c)) + '</button>'; }).join('');
 $('#bp58Sec2').textContent = '';
 var seen = {}, items = (allMenu || []).filter(function(p){
 var c = canon(p.name); if(!c || seen[c]) return false; seen[c] = 1;
 return (pcat === 'Tutti' || p.category === pcat) && (!q || c.indexOf(q) >= 0);
 });
 $('#bp58List').innerHTML = items.length ? items.map(function(p){
 var k = pk(p.name), of = !!OFF[k];
 var pings = parseIngredients(p.description), hasIng = !of && pings.length > 0, nOffI = pings.filter(function(i){ return OFF[canon(i)]; }).length;
 return RW(of, 'data-k="' + X(k) + '" data-n="' + X(p.name) + '"' + (hasIng ? ' data-pick="' + X(p.name) + '"' : ''), p.name, nOffI ? nOffI + ' ' + L(nOffI > 1 ? 'ingredienti finiti' : 'ingrediente finito', 'مكوّن خلصان') : '', 1);
 }).join('') : '<span class="bp58-note">' + L('Nessun prodotto. Scrivilo qui sotto.', 'مفيش صنف. اكتبه تحت.') + '</span>';
 } else {
 cats.style.display = 'none';
 var map = allIngs();
 $('#bp58Sec2').textContent = '';
 var keys = Object.keys(map).filter(function(k){ return !q || k.indexOf(q) >= 0; }).sort(function(a, b){
 return ((OFF[b] ? 1 : 0) - (OFF[a] ? 1 : 0)) || (map[b].c - map[a].c) || map[a].n.localeCompare(map[b].n);
 });
 var RR = function(k){ var c = map[k].c; return RW(!!OFF[k], 'data-k="' + X(k) + '"', map[k].n, c ? L('in ' + c + (c > 1 ? ' piatti' : ' piatto'), 'في ' + c + ' صنف') : ''); }, A = keys.filter(function(k){ return OFF[k] || (map[k].c > 1 && !NOING.test(map[k].n)) || q; }), B = keys.filter(function(k){ return A.indexOf(k) < 0; }).sort(function(a, b){ return (NOING.test(map[a].n) ? 1 : 0) - (NOING.test(map[b].n) ? 1 : 0) || map[a].n.localeCompare(map[b].n); });
 $('#bp58List').innerHTML = A.map(RR).join('') + (B.length ? '<button type="button" class="mo" data-rare aria-expanded="' + rare + '">' + (rare ? '▴ ' : '▾ ') + L('Usati poco', 'بيستعملوا قليل') + ' · ' + B.length + '</button>' + (rare ? B.map(RR).join('') : '') : '');
 }
 $('#bp58Sync').textContent = shared ? L('Vale su tutti i dispositivi.', 'بيبان على كل الأجهزة.') : L('Solo su questo dispositivo: manca la rete.', 'على الجهاز ده بس: مفيش نت.');
}
function openSheet(){
 var o = mkOv('bp58Sheet');
 if(!o.firstChild){
 o.innerHTML = '<div class="bp58-sh"><div class="bp58-h"><b id="bp58Ti"></b><button type="button" data-x aria-label="Chiudi">✕</button></div>' +
 '<div id="bp58OffChips" class="bp58-chips"></div>' +
 '<div id="bp58Pick"></div>' +
 '<div id="bp58Tabs" class="bp58-tabs hp"></div>' +
 '<input id="bp58Q" class="hp" type="search" autocomplete="off">' +
 '<div id="bp58Cats" class="bp58-cats hp"></div><div id="bp58Note" class="bp58-note hp"></div>' +
 '<div id="bp58Sec2" class="bp58-sec hp"></div><div id="bp58List" class="bp58-grid hp"></div>' +
 '<div class="bp58-add hp"><input id="bp58New" type="text" placeholder="➕ Aggiungi ingrediente non in lista..." autocomplete="off"><button type="button" data-add>Aggiungi</button></div>' +
 '<div id="bp58Sync" class="bp58-note hp"></div>' +
 '</div>';
 $('#bp58Q', o).oninput = drawSheet;
 o.onclick = function(e){
 var b = e.target.closest('button');
 if(e.target.id === 'bp58Pick'){ pick = null; drawSheet(); return; }
 if(e.target === o || (b && b.hasAttribute('data-x'))){ pick = null; o.classList.remove('on'); sheetOpen = false; return; }
 if(!b) return;
 if(b.hasAttribute('data-pback')){ pick = null; drawSheet(); return; }
 if(b.hasAttribute('data-pk')){
 var kk = b.getAttribute('data-pk'), nn = b.getAttribute('data-n') || kk.slice(2); vib();
 if(OFF[kk]){ setProd(OFF[kk].n, false); toast('✅ ' + nn + ' di nuovo disponibile'); }
 else { setProd(nn, true); toast('🚫 ' + nn + ' esaurito', true); S(function(){ if(scanCart().length) openCartAlert(); }); pick = null; drawSheet(); }
 return;
 }
 if(b.hasAttribute('data-pick')){ pick = b.getAttribute('data-pick'); drawSheet(); return; }
 if(b.hasAttribute('data-rare')){ rare = !rare; drawSheet(); return; }
 if(b.hasAttribute('data-tab')){ pick = null; tab = b.getAttribute('data-tab'); var qq = $('#bp58Q', o); if(qq) qq.value = ''; drawSheet(); return; }
 if(b.hasAttribute('data-cat')){ pcat = b.getAttribute('data-cat'); drawSheet(); return; }
 if(b.hasAttribute('data-all')){
 var ks = Object.keys(OFF);
 if(ks.length && confirm(L('Segnare tutto come disponibile?', 'ترجّع كل حاجة متاحة؟'))){ ks.forEach(function(k){ delete OFF[k]; }); push(ks); refreshAll(); }
 return;
 }
 if(b.hasAttribute('data-add')){
 var inp = $('#bp58New', o), v = inp.value.trim(); if(!v) return;
 if(tab === 'prod'){
 if(OFF[pk(v)]){ toast('Già in lista: ' + OFF[pk(v)].n, true); return; }
 setProd(v, true); inp.value = ''; toast('🚫 ' + cap(v) + ' esaurito', true); S(function(){ if(scanCart().length) openCartAlert(); }); return;
 }
 if(isOff(v)){ toast('Già in lista: ' + OFF[canon(v)].n, true); return; }
 setOff(v, true); inp.value = ''; toast('⛔ ' + cap(v) + ' esaurito'); return;
 }
 var k = b.getAttribute('data-k'); if(!k) return;
 vib();
 if(k.indexOf('p:') === 0){
 if(OFF[k]){ var pn = OFF[k].n; setProd(pn, false); toast('✅ ' + pn + ' di nuovo disponibile'); }
 else { var pn2 = b.getAttribute('data-n') || k.slice(2); setProd(pn2, true); toast('🚫 ' + pn2 + ' esaurito', true); S(function(){ if(scanCart().length) openCartAlert(); }); }
 return;
 }
 if(OFF[k]){ var nm = OFF[k].n; setOff(nm, false); toast('✅ ' + nm + ' di nuovo disponibile'); }
 else {
 var map = allIngs(), nm2 = (map[k] && map[k].n) || k; setOff(nm2, true);
 var u = usedIn(k); toast('⛔ ' + nm2 + ' esaurito' + (u.length ? ' · usato in: ' + u.slice(0, 4).join(', ') + (u.length > 4 ? '…' : '') : ''), true);
 S(function(){ if(scanCart().length) openCartAlert(); });
 }
 };
 }
 pick = null; o.classList.add('on'); sheetOpen = true; drawSheet();
}
document.addEventListener('click', function(e){ /* il vecchio pulsante «Esauriti» ora apre gli ingredienti */
 var b = e.target.closest && e.target.closest('#b52Out'); if(!b) return;
 e.preventDefault(); e.stopImmediatePropagation(); openSheet();
}, true);

/* ---------- ingredienti esauriti presenti in un prodotto ---------- */
function findProd(name){
 var n = String(name || '').trim().toLowerCase();
 return (allMenu || []).filter(function(p){ return String(p.name || '').trim().toLowerCase() === n; })[0] || null;
}
function modsParse(arr){
 var rem = [], add = [];
 (arr || []).forEach(function(m){
 m = String(m || '').trim(); var l = m.toLowerCase();
 if(l.indexOf('senza') === 0) rem.push(m.replace(/^senza\s+/i, '').trim());
 else if(m.charAt(0) === '+') add.push(m.replace(/^\+\s*/, '').trim());
 });
 return {rem: rem, add: add};
}
function offIn(base, rem, add, src){
 var remK = {}, seen = {}, out = [];
 (rem || []).forEach(function(r){ remK[canon(r)] = 1; });
 (base || []).forEach(function(i){ var k = canon(i); if(!remK[k] && OFF[k] && !seen[k]){ seen[k] = 1; out.push({name: i, key: k, extra: false, src: src}); } });
 (add || []).forEach(function(i){ var k = canon(i); if(OFF[k] && !seen[k]){ seen[k] = 1; out.push({name: i, key: k, extra: true, src: src}); } });
 return out;
}
function partsOf(name){
 var g = null; S(function(){ g = bpGustiInfo(name); });
 if(!g) return null;
 return g.parts.map(function(p, i){
 var m = String(p).match(/^(.*?)\s*\[(.*)\]\s*$/);
 if(m) return {n: m[1].trim(), mods: modsParse(m[2].split(','))};
 /* b38.366: i livelli gusti separano le modifiche [senza X, +Y] in g.mods[i]: senza questo il «Senza» / la sostituzione di una meta' non toglieva mai l'avviso «esaurito» */
 return {n: String(p).trim(), mods: modsParse((g.mods && g.mods[i]) || [])};
 });
}
function cartIssues(it){
 if(!it || bpIsSvc(it.name)) return [];
 var rem = it.removedIngs || [], add = it.addedIngs || [], out = [], parts = partsOf(it.name);
 if(parts){
 parts.forEach(function(pt){
 var p = findProd(pt.n); if(!p) return;
 out = out.concat(offIn(parseIngredients(p.description), rem.concat(pt.mods.rem), add.concat(pt.mods.add), pt.n));
 });
 } else {
 var p2 = null;
 if(it.menu_id != null) p2 = (allMenu || []).filter(function(x){ return String(x.id) === String(it.menu_id); })[0];
 if(!p2) p2 = findProd(it.name);
 out = offIn(parseIngredients(it.baseDesc || (p2 && p2.description) || ''), rem, add, it.name);
 }
 var seen = {}; return out.filter(function(x){ if(seen[x.key]) return false; seen[x.key] = 1; return true; });
}
function rowIssues(row){ /* riga di order_items (ordini online / salvati) */
 var nm = String((row && row.product_name) || ''); if(!nm || bpIsSvc(nm)) return [];
 var sp = splitProductAndMods(nm), mods = modsParse(sp.mods), parts = partsOf(sp.baseName), out = [];
 if(parts){
 parts.forEach(function(pt){ var p = findProd(pt.n); if(p) out = out.concat(offIn(parseIngredients(p.description), mods.rem.concat(pt.mods.rem), mods.add.concat(pt.mods.add), pt.n)); });
 } else {
 var p2 = findProd(sp.baseName); if(p2) out = offIn(parseIngredients(p2.description), mods.rem, mods.add, sp.baseName);
 }
 var seen = {}; return out.filter(function(x){ if(seen[x.key]) return false; seen[x.key] = 1; return true; });
}
var _ci0 = cartIssues, _ri0 = rowIssues;
cartIssues = function(it){
 var out = _ci0(it); if(!it || bpIsSvc(it.name)) return out;
 var names = [it.name], parts = partsOf(it.name); if(parts) parts.forEach(function(pt){ names.push(pt.n); });
 return wholeIssues(names, it.name).concat(out);
};
rowIssues = function(row){
 var out = _ri0(row), nm = String((row && row.product_name) || ''); if(!nm || bpIsSvc(nm)) return out;
 var sp = splitProductAndMods(nm), names = [sp.baseName], parts = partsOf(sp.baseName); if(parts) parts.forEach(function(pt){ names.push(pt.n); });
 return wholeIssues(names, sp.baseName).concat(out);
};
function scanCart(){
 var list = [];
 cart.forEach(function(it, key){
 var iss = cartIssues(it).filter(function(x){ return !(it.__ack && it.__ack[x.key]); });
 if(iss.length) list.push({key: key, it: it, iss: iss});
 });
 return list;
}

/* ---------- avviso nel carrello: l'operatore decide, il sistema non cambia/rifiuta da solo ---------- */
function closeCartAlert(){ var o = $('#bp58Alert'); if(o) o.classList.remove('on'); }
function drawCartAlert(){
 var o = $('#bp58Alert'); if(!o) return;
 var list = scanCart();
 if(!list.length){ closeCartAlert(); return; }
 var h = '<div class="bp58-sh"><div class="bp58-h"><b>⛔ Esaurito</b><button type="button" data-x>✕</button></div>' +
 '<div class="bp58-note">Avvisa il cliente: può cambiare, ordinare senza oppure accettare così com\'è.</div><div style="overflow:auto">';
 list.forEach(function(x){
 h += '<div class="bp58-it"><b>' + X(x.it.name) + '</b> <span class="muted">' + X(x.it.size || '') + ' × ' + x.it.qty + '</span>';
 x.iss.forEach(function(g){
 if(g.whole){
 h += '<div class="bp58-ing"><div>🚫 ' + X(g.name) + ' esaurito</div><div class="bp58-btns">' +
 '<button type="button" class="bp58-b3" data-a="ok" data-k="' + X(x.key) + '" data-i="' + X(g.key) + '">✅ Il cliente accetta / lo prepariamo</button>' +
 '<button type="button" class="bp58-b4" data-a="togli" data-k="' + X(x.key) + '">🗑️ Togli il prodotto</button></div></div>';
 return;
 }
 h += '<div class="bp58-ing"><div>⛔ ' + X(g.name) + ' esaurito' + (g.src && g.src !== x.it.name ? ' · ' + X(g.src) : '') + '</div><div class="bp58-btns">' +
 '<button type="button" class="bp58-b1" data-a="senza" data-k="' + X(x.key) + '" data-i="' + X(g.key) + '">' + (g.extra ? '🚫 Togli l\'extra' : '🚫 Senza ' + X(g.name)) + '</button>' +
 '<button type="button" class="bp58-b2" data-a="sost" data-k="' + X(x.key) + '" data-i="' + X(g.key) + '">🔁 Sostituisci ' + X(g.name) + ' <small>(gratis)</small></button>' +
 '<button type="button" class="bp58-b4" data-a="cambia" data-k="' + X(x.key) + '">✏️ Modifica ingredienti</button>' +
 '<button type="button" class="bp58-b3" data-a="ok" data-k="' + X(x.key) + '" data-i="' + X(g.key) + '">✅ Il cliente accetta così</button>' +
 '<button type="button" class="bp58-b4" data-a="togli" data-k="' + X(x.key) + '">🗑️ Togli il prodotto</button></div></div>';
 });
 h += '</div>';
 });
 h += '</div><div class="bp58-note">Scegli cosa fare per ogni ingrediente: il salvataggio dell\'ordine resta bloccato finché non decidi.</div></div>';
 o.innerHTML = h; o.classList.add('on');
}
var SW = {key: null, ik: null};
function drawSwap(q){
 var o = $('#bp58Alert'); if(!o) return;
 var it = null; cart.forEach(function(v, k){ if(String(k) === String(SW.key)) it = v; });
 var iss = it && cartIssues(it).filter(function(x){ return x.key === SW.ik; })[0];
 if(!iss){ drawCartAlert(); return; }
 var have = {}; try{ parseIngredients(it.baseDesc || '').forEach(function(n){ have[canon(n)] = 1; }); }catch(e){}
 (it.addedIngs || []).forEach(function(n){ have[canon(n)] = 1; });
 var qq = canon(q || ''), seen = {}, list = [];
 try{ getAllKnownIngredients().forEach(function(n){ var c = canon(n); if(!c || seen[c] || have[c] || OFF[c]) return; seen[c] = 1; if(!qq || c.indexOf(qq) >= 0) list.push(n); }); }catch(e){}
 list.sort(function(a, b){ return String(a).localeCompare(String(b), 'it'); });
 o.innerHTML = '<div class="bp58-sh"><div class="bp58-h"><b>🔁 Sostituisci ' + X(iss.name) + ' con…</b><button type="button" data-x>✕</button></div>' +
 '<div class="bp58-note">Il nuovo ingrediente prende il posto di «' + X(iss.name) + '» (esaurito): <b>nessun extra da pagare</b>, il prezzo resta quello della pizza.</div>' +
 '<input type="search" id="bp58Sq" placeholder="Cerca ingrediente… 🎤" autocomplete="off" value="' + X(q || '') + '">' +
 '<div style="overflow:auto;display:flex;flex-wrap:wrap;gap:8px;padding:4px 0">' + (list.slice(0, 80).map(function(n){ return '<button type="button" class="bp58-b3" style="flex:0 0 auto;min-height:44px;padding:0 14px;border-radius:99px;border:0;font-weight:800" data-a="pick" data-k="' + X(SW.key) + '" data-p="' + X(n) + '">' + X(n) + '</button>'; }).join('') || '<span class="bp58-note">Nessun ingrediente trovato.</span>') + '</div>' +
 '<button type="button" class="bp58-b4" data-a="back" data-k="' + X(SW.key) + '" style="min-height:44px;border-radius:12px;border:0;font-weight:800">‹ Indietro</button></div>';
 o.classList.add('on');
 var inp = $('#bp58Sq'); if(inp){ try{ inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }catch(e){} }
}
function openCartAlert(){
 var o = mkOv('bp58Alert');
 if(!o.__wiredQ){ o.__wiredQ = 1; o.addEventListener('input', function(e){ if(e.target && e.target.id === 'bp58Sq') drawSwap(e.target.value); }); }
 if(!o.__wired){
 o.__wired = 1;
 o.onclick = function(e){
 var b = e.target.closest('button');
 if(e.target === o || (b && b.hasAttribute('data-x'))){ closeCartAlert(); return; }
 if(!b || !b.getAttribute('data-a')) return;
 var a = b.getAttribute('data-a'), key = b.getAttribute('data-k'), ik = b.getAttribute('data-i');
 var it = null; cart.forEach(function(v, k){ if(String(k) === String(key)) it = v; });
 if(!it){ drawCartAlert(); return; }
 if(a === 'back'){ drawCartAlert(); return; }
 if(a === 'sost'){
  var iss1 = cartIssues(it).filter(function(x){ return x.key === ik; })[0]; if(!iss1) return;
  closeCartAlert();
  S(function(){
   var orig = {}; (it.addedIngs || []).forEach(function(n){ orig[canon(n)] = 1; try{ orig[ingNorm(n)] = 1; }catch(e){} });
   window.__bpSwapMode = {key: key, orig: orig, out: iss1.name};
   openCartIngModal(key);
   var base = []; try{ base = parseIngredients(it.baseDesc || ''); }catch(e){}
   var exact = base.filter(function(n){ return canon(n) === iss1.key; })[0] || iss1.name;
   tempRemovedIngs.add(exact);
   try{ ssRedrawTop(); ssBar(); }catch(e){}
   toast('🔁 Scegli cosa mettere al posto di ' + iss1.name + ' · gratis');
  });
  return;
 }
 if(a === 'pick'){
  var iss0 = cartIssues(it).filter(function(x){ return x.key === SW.ik; })[0], nm = b.getAttribute('data-p');
  if(iss0 && nm){
   it.removedIngs = it.removedIngs || [];
   if(!it.removedIngs.some(function(n){ return canon(n) === iss0.key; })) it.removedIngs.push(iss0.name);
   it.addedIngs = it.addedIngs || [];
   if(!it.addedIngs.some(function(n){ return canon(n) === canon(nm); })) it.addedIngs.push(nm);
   it.__swapIns = (it.__swapIns || []).concat([nm]);
   S(function(){ it.extraPrice = ssSumExtra(new Set(it.addedIngs)); it.price = Math.round((it.basePrice + it.extraPrice) * 100) / 100; });
   vib(); toast('🔁 ' + iss0.name + ' → ' + nm + ' · gratis');
  }
  S(renderCart); drawCartAlert(); return;
 }
 var iss = cartIssues(it).filter(function(x){ return x.key === ik; })[0];
 vib();
 if(a === 'senza' && iss){
 if(iss.extra){
 it.addedIngs = (it.addedIngs || []).filter(function(n){ return canon(n) !== iss.key; });
 S(function(){ it.extraPrice = ssSumExtra(new Set(it.addedIngs)); it.price = Math.round((it.basePrice + it.extraPrice) * 100) / 100; });
 } else {
 it.removedIngs = it.removedIngs || [];
 if(!it.removedIngs.some(function(n){ return canon(n) === iss.key; })) it.removedIngs.push(iss.name);
 }
 } else if(a === 'ok' && iss){
 it.__ack = it.__ack || {}; it.__ack[iss.key] = 1;
 var note = '⚠️ ' + iss.name + ' esaurito · cliente informato';
 if(String(it.itemNote || '').indexOf(note) < 0) it.itemNote = (it.itemNote ? it.itemNote + ' · ' : '') + note;
 } else if(a === 'cambia'){
 closeCartAlert(); S(function(){ openCartIngModal(key); }); return;
 } else if(a === 'togli'){
 cart.delete(key);
 }
 S(renderCart); drawCartAlert();
 };
 }
 drawCartAlert();
}
S(function(){ /* ogni inserimento nel carrello (tocco, voce, AI, ripeti ordine) passa dal controllo */
 var _set = cart.set.bind(cart), tmr = 0;
 cart.set = function(k, v){
 var r = _set(k, v);
 clearTimeout(tmr); tmr = setTimeout(function(){ S(function(){ if(scanCart().length){ vib([150, 70, 150]); openCartAlert(); } }); }, 250);
 return r;
 };
});
S(function(){
 if(typeof bpAddSaveLayer === 'function') bpAddSaveLayer(50, async function(next){
 var l = scanCart();
 if(l.length){ openCartAlert(); vib([180, 80, 180]); S(function(){ setMsg('orderMsg', '⛔ Ingredienti esauriti nel carrello: scegli cosa fare prima di salvare', 'error'); }); return null; }
 return next();
 });
 else console.error('[bp] bpAddSaveLayer mancante: controllo ingredienti esauriti non attivo');
 
 bpCartAfter(function(){  S(markCart); });
});
function markCart(){
 var box = $('#cart'); if(!box) return;
 var rows = box.querySelectorAll('.cartrow'), i = 0;
 cart.forEach(function(it){
 var row = rows[i++]; if(!row) return;
 Array.prototype.forEach.call(row.querySelectorAll('.p-ing-pill'), function(p){
 if(OFF[canon(p.textContent.replace(/^⛔\s*/, ''))] && !p.hasAttribute('data-bp58off')){ p.setAttribute('data-bp58off', '1'); p.textContent = '⛔ ' + p.textContent; }
 });
 var iss = cartIssues(it); if(!iss.length) return;
 var open = iss.filter(function(x){ return !(it.__ack && it.__ack[x.key]); });
 var d = document.createElement('div');
 if(open.length){
 d.className = 'bp58-warn'; d.innerHTML = '<span>⛔ ' + open.map(function(x){ return X(x.name) + ' esaurito'; }).join(' · ') + '</span><button type="button" data-bp58dec>Decidi</button>';
 d.querySelector('[data-bp58dec]').onclick = function(){ openCartAlert(); };
 } else { d.className = 'bp58-okline'; d.textContent = '✅ ' + iss.map(function(x){ return x.name; }).join(', ') + ' esaurito · cliente informato'; }
 row.firstElementChild.appendChild(d);
 });
}

/* ---------- ordini online: avviso PRIMA di accettare o rifiutare ---------- */
function orderIssues(items){
 var out = [], seen = {};
 (items || []).forEach(function(r){ rowIssues(r).forEach(function(g){ var k = String(r.product_name) + '|' + g.key; if(seen[k]) return; seen[k] = 1; out.push({row: r, g: g}); }); });
 return out;
}
function openOnlineAlert(o, iss, mode, btn){
 var ov = mkOv('bp58Online');
 var tel = o.phone ? '<a href="tel:' + X(o.phone) + '"><button type="button" class="bp58-b2">📞 Chiama ' + X(o.phone) + '</button></a>' : '';
 ov.innerHTML = '<div class="bp58-sh"><div class="bp58-h"><b>⚠️ Ordine online con articoli esauriti</b><button type="button" data-x>✕</button></div>' +
 '<div class="bp58-note">Ordine #' + X(o.id) + ' · ' + X(o.customer_name || 'Cliente') + '</div><div style="overflow:auto">' +
 iss.map(function(x){ return '<div class="bp58-it"><b>' + X(x.row.product_name) + '</b><div class="bp58-ing"><div>⛔ ' + X(x.g.name) + ' esaurito</div></div></div>'; }).join('') +
 '</div><div class="bp58-note">Chiama il cliente: può cambiare ingrediente o accettare così com\'è. Poi scegli.</div>' +
 '<div class="bp58-btns">' + tel +
 '<button type="button" class="' + (mode === 'acc' ? 'bp58-b3' : 'bp58-b1') + '" data-go>' + (mode === 'acc' ? '✅ Accetta comunque' : '❌ Rifiuta comunque') + '</button>' +
 '<button type="button" class="bp58-b4" data-x>↩️ Torna indietro</button></div></div>';
 ov.classList.add('on');
 ov.onclick = function(e){
 var b = e.target.closest('button');
 if(e.target === ov || (b && b.hasAttribute('data-x'))){ ov.classList.remove('on'); return; }
 if(b && b.hasAttribute('data-go')){ ov.classList.remove('on'); btn.__bpOk = true; try{ btn.click(); }finally{ btn.__bpOk = false; } }
 };
}
document.addEventListener('click', function(e){
 var b = e.target.closest && e.target.closest('[data-oacc],[data-orej]');
 if(!b || b.__bpOk) return;
 S(function(){
 var card = b.closest('.panel.order'), h = card && card.querySelector('h3'), m = h && h.textContent.match(/#\s*(\d+)/); if(!m) return;
 var o = (orders || []).filter(function(x){ return String(x.id) === m[1]; })[0]; if(!o) return;
 var iss = orderIssues(itemsByOrder.get(o.id)); if(!iss.length) return;
 e.preventDefault(); e.stopImmediatePropagation();
 vib([180, 80, 180]); openOnlineAlert(o, iss, b.hasAttribute('data-oacc') ? 'acc' : 'rej', b);
 });
}, true);
var warned = {};
setInterval(function(){
 if(document.hidden) return;
 S(function(){
 (orders || []).forEach(function(o){
 if(!o.online_pending || warned[o.id]) return;
 var items = itemsByOrder.get(o.id); if(!items) return;
 warned[o.id] = 1;
 var iss = orderIssues(items); if(!iss.length) return;
 var names = []; iss.forEach(function(x){ if(names.indexOf(x.g.name) < 0) names.push(x.g.name); });
 vib([200, 80, 200]); toast('⚠️ Ordine #' + o.id + ' contiene ingrediente esaurito: ' + names.join(', '), true);
 });
 });
}, 5000);

/* ---------- avvisa anche l'estrattore AI ---------- */
S(function(){
 var _gp = gemBuildPrompt;
 gemBuildPrompt = function(){
 var s = _gp.apply(this, arguments), l = offList();
 return l.length ? s + '\n\nESAURITI OGGI (ingredienti e prodotti non disponibili): ' + l.map(function(x){ return x.n; }).join(', ') + '.' : s;
 };
});

function refreshAll(){
 S(function(){ var b = $('#b52OutN'); if(b){ var n = offList().length; b.textContent = n ? '(' + n + ')' : ''; } });
 S(drawSheet); S(renderCart);
}
window.BPING = {setProd: setProd, openSheet: openSheet, count: function(){ return offList().length; }, isOff: isOff, list: offList, setOff: setOff, canon: canon, dedupe: dedupe};

/* ---------- editor traduzioni del menu (nomi, categorie, ingredienti) ---------- */
var TR = {}; try{ TR = JSON.parse(localStorage.getItem(LS_TR) || '{}') || {}; }catch(e){ TR = {}; }
function applyTR(){ return; if(window.BPAR && Object.keys(TR).length) S(function(){ BPAR.add(TR); }); }
async function pullTR(){ return;
 if(!haveSb()) return;
 try{
 var r = await sb.from('bp36_data').select('data').eq('key', KEY_TR).maybeSingle();
 if(r && !r.error && r.data && r.data.data && r.data.data.tr && typeof r.data.data.tr === 'object'){
 var changed = false; Object.keys(r.data.data.tr).forEach(function(k){ if(TR[k] !== r.data.data.tr[k]){ TR[k] = r.data.data.tr[k]; changed = true; } });
 if(changed){ try{ localStorage.setItem(LS_TR, JSON.stringify(TR)); }catch(e){} applyTR(); }
 }
 }catch(e){}
}
async function pushTR(){
 try{ localStorage.setItem(LS_TR, JSON.stringify(TR)); }catch(e){}
 if(!haveSb()) return;
 try{ await sb.from('bp36_data').upsert({key: KEY_TR, data: {tr: TR}, updated_at: new Date().toISOString()}); }catch(e){}
}
