/* ================= CHIUSURA CASSA & INCASSI GIORNALIERI ================= */
function setCassaToday(){
 el('cassaDate').value = toLocalDateStr(new Date());
 renderCassaReport();
}

/* (rimossa: getOrdersForDate, mai usata) */

function computeDayStats(dayOrders){
 let valid = dayOrders.filter(o=>normStatus(o.status)!=='Annullato');
 let cancelled = dayOrders.filter(o=>normStatus(o.status)==='Annullato');
 let totalRevenue = valid.reduce((s,o)=>s+Number(o.total||0),0);

 let cashOrders = valid.filter(o=>String(o.payment_method||'').toLowerCase().includes('contanti'));
 let appOrders = valid.filter(o=>String(o.payment_method||'').toLowerCase().includes('altro'));
 let cardOrders = valid.filter(o=>{ let pm=String(o.payment_method||'').toLowerCase(); return !pm.includes('contanti') && !pm.includes('altro') && !pm.includes('da pagare'); });
 let appTotal = appOrders.reduce((s,o)=>s+Number(o.total||0),0);
 let cashTotal = cashOrders.reduce((s,o)=>s+bpNet(o),0);
 let cardTotal = cardOrders.reduce((s,o)=>s+bpNet(o),0);
 let bnOrders = valid.filter(o=>bpBn(o)), bnTotal = Math.round(bnOrders.reduce((s,o)=>s+bpBn(o).tot,0)*100)/100, bnPz = bnOrders.reduce((s,o)=>s+bpBn(o).n,0);
 let dueOrders = valid.filter(o=>String(o.payment_method||'').toLowerCase().includes('da pagare'));
 let dueTotal = dueOrders.reduce((s,o)=>s+Number(o.total||0),0);

 let delivOrders = valid.filter(o=>String(o.order_type||'').toLowerCase().includes('consegna') || String(o.order_type||'').toLowerCase().includes('domicilio'));
 let aspOrders = valid.filter(o=>!String(o.order_type||'').toLowerCase().includes('consegna') && !String(o.order_type||'').toLowerCase().includes('domicilio'));
 let delivTotal = delivOrders.reduce((s,o)=>s+Number(o.total||0),0);
 let aspTotal = aspOrders.reduce((s,o)=>s+Number(o.total||0),0);

 return {
 validCount: valid.length,
 cancelledCount: cancelled.length,
 totalRevenue,
 cashCount: cashOrders.length,
 cashTotal,
 bnCount: bnOrders.length, bnTotal, bnPz,
 cardCount: cardOrders.length,
 dueCount: dueOrders.length,
 dueTotal: dueTotal,
 cardTotal,
 appCount: appOrders.length,
 appTotal,
 delivCount: delivOrders.length,
 delivTotal,
 aspCount: aspOrders.length,
 aspTotal,
 validOrders: valid
 };
}

var cassaDayOrders = [], cassaDayItems = new Map();
async function fetchCassaDay(dateStr){
 var s = new Date(dateStr+'T00:00:00'), e = new Date(s); e.setDate(e.getDate()+1);
 var r = await bpOrdersInRange('*', '*', s, e, {limit: 1000});
 cassaDayOrders = r.data || [];
 cassaDayItems = new Map();
 var ids = cassaDayOrders.map(function(o){return o.id;});
 if(ids.length){
 var ri = await sb.from('order_items').select('*').in('order_id', ids);
 (ri.data||[]).forEach(function(i){
 if(!cassaDayItems.has(i.order_id)) cassaDayItems.set(i.order_id,[]);
 cassaDayItems.get(i.order_id).push(i);
 });
 }
}
async function renderCassaReport(){
 if(el('cassaUnlockedView').classList.contains('hidden')) return;
 let todayStr = toLocalDateStr(new Date());
 let targetDate = el('cassaDate').value || todayStr;
 await fetchCassaDay(targetDate);
 let dayOrders = cassaDayOrders;
 let st = computeDayStats(dayOrders);

 el('cassaCards').innerHTML = `
 <div class="cassa-card tot">
 <div class="c-label">💰 TOTALE INCASSO NETTO</div>
 <div class="c-val">${euro(st.totalRevenue)}</div>
 <div class="c-sub">✅ ${st.validCount} ordini validi · ❌ ${st.cancelledCount} annullati</div>
 </div>
 <div class="cassa-card cash">
 <div class="c-label">💵 INCASSO CONTANTI (CASSA)</div>
 <div class="c-val" style="color:var(--green)">${euro(st.cashTotal)}</div>
 <div class="c-sub">🧾 ${st.cashCount} ordini pagati in contanti</div>
 </div>
 <div class="cassa-card card">
 <div class="c-label">💳 INCASSO CARTA / POS</div>
 <div class="c-val" style="color:var(--blue)">${euro(st.cardTotal)}</div>
 <div class="c-sub">🧾 ${st.cardCount} ordini con Carta</div>
 </div>
 <div class="cassa-card app">
 <div class="c-label">📲 APP DELIVERY (Deliveroo · Glovo · Just Eat)</div>
 <div class="c-val" style="color:#f79009">${euro(st.appTotal)}</div>
 <div class="c-sub">🧾 ${st.appCount} ordini · da incassare dalle piattaforme</div>
 </div>
 <div class="cassa-card deliv">
 <div class="c-label">🛵 TOTALE CONSEGNE A DOMICILIO</div>
 <div class="c-val" style="color:var(--purple)">${euro(st.delivTotal)}</div>
 <div class="c-sub">🛵 ${st.delivCount} consegne effettuate</div>
 </div>
 <div class="cassa-card asp">
 <div class="c-label">🛍️ TOTALE ASPORTO / BANCO</div>
 <div class="c-val" style="color:var(--orange)">${euro(st.aspTotal)}</div>
 <div class="c-sub">🛍️ ${st.aspCount} ordini d'asporto</div>
 </div>
 `;

 let prodCounts = new Map();
 st.validOrders.forEach(o=>{
 let items = cassaDayItems.get(o.id) || [];
 items.forEach(i=>{
 if(bpIsSvc(i.product_name)) return;
 let base = splitProductAndMods(i.product_name).baseName;
 let key = `${base} (${i.size||'Normale'})`;
 let cur = prodCounts.get(key) || {qty:0, tot:0, base};
 cur.qty += Number(i.quantity||1);
 cur.tot += Number(i.line_total||0);
 prodCounts.set(key, cur);
 });
 });

 let topArr = [...prodCounts.entries()].sort((a,b)=>b[1].qty - a[1].qty).slice(0,12);
 el('cassaTopProducts').innerHTML = topArr.length
 ? topArr.map(([name, info], idx)=>`
 <div class="order-item-line" style="padding:7px 0">
 <span><strong>#${idx+1} · ${esc(name)}</strong></span>
 <span><span class="pill">${info.qty} pz</span> <strong>${euro(info.tot)}</strong></span>
 </div>
 `).join('')
 : '<p class="muted">Nessun prodotto venduto in questa data.</p>';

 let byStatus = ALL_STATUSES.map(s=>{
 let cnt = dayOrders.filter(o=>normStatus(o.status)===s).length;
 let sum = dayOrders.filter(o=>normStatus(o.status)===s).reduce((a,b)=>a+Number(b.total||0),0);
 return `<div class="order-item-line" style="padding:7px 0"><span><strong>${esc(s)}</strong></span><span>${cnt} ordini · <strong>${euro(sum)}</strong></span></div>`;
 }).join('');
 el('cassaBreakdown').innerHTML = byStatus;
}

function printCassaSummary(){
 let targetDate = el('cassaDate').value || toLocalDateStr(new Date());
 let st = computeDayStats(cassaDayOrders);
 let html = `
 <div class="receipt-card">
 <div class="rc-header">
 <div class="rc-brand">${esc(bpBrandUp())}</div>
 <div class="rc-sub">REPORT CHIUSURA CASSA GIORNALIERA</div>
 </div>
 <div class="rc-customer-box">
 <div><strong>Data:</strong> ${esc(targetDate)}</div>
 <div><strong>Ordini Validi:</strong> ${st.validCount} (Annullati: ${st.cancelledCount})</div>
 </div>
 <div class="rc-items-section">
 <div class="rc-item"><div class="rc-item-top"><span>💵 <strong>Contanti (${st.cashCount} ordini)</strong></span><strong>${euro(st.cashTotal)}</strong></div></div>
 <div class="rc-item"><div class="rc-item-top"><span>💳 <strong>Carta (${st.cardCount} ordini)</strong></span><strong>${euro(st.cardTotal)}</strong></div></div>
 <div class="rc-item"><div class="rc-item-top"><span>📲 <strong>App Delivery (${st.appCount} ordini)</strong></span><strong>${euro(st.appTotal)}</strong></div></div>
 ${st.dueCount ? `<div class="rc-item"><div class="rc-item-top"><span>🕓 <strong>Da pagare (${st.dueCount} ordini)</strong></span><strong>${euro(st.dueTotal)}</strong></div></div>` : ''}
 <div class="rc-item"><div class="rc-item-top"><span>🛵 <strong>Consegne (${st.delivCount} ordini)</strong></span><strong>${euro(st.delivTotal)}</strong></div></div>
 <div class="rc-item"><div class="rc-item-top"><span>🛍️ <strong>Asporto (${st.aspCount} ordini)</strong></span><strong>${euro(st.aspTotal)}</strong></div></div>
 </div>
 <div class="rc-total-bar">
 <span class="rc-tot-label">TOTALE GIORNATA</span>
 <span class="rc-tot-val">${euro(st.totalRevenue)}</span>
 </div>
 <div class="rc-footer">Stampato il ${new Date().toLocaleString('it-IT')}</div>
 </div>
 `;
 el('receiptContainer').innerHTML = html;
 el('detailsModal').classList.remove('hidden');
}

/* ================= GESTIONE MENU, CATEGORIE & INGREDIENTI (ADMIN) ================= */
var bpSel=new Set();
function bpBulkBar(){var b=el('bpBulk');if(b){b.classList.toggle('hidden',!bpSel.size);el('bpBulkN').textContent=bpSel.size;}}
async function bpBulk(op){
 var ids=[...bpSel],rows=allMenu.filter(x=>bpSel.has(x.id)),res={};
 if(!ids.length)return;
 if(op==='on'||op==='off')res=await sb.from('menu').update({active:op==='on'}).in('id',ids);
 else if(op==='cat'){var c=prompt('Nuova categoria:',adminCategory!=='Tutti'?adminCategory:'');if(!c||!c.trim())return;res=await sb.from('menu').update({category:c.trim()}).in('id',ids);}
 else if(op==='price'){
 var v=prompt('Modifica prezzo (normale e maxi). Es: +0.50 -1 +10% -5%');if(!v)return;
 var m=v.trim().match(/^([+-])\s*(\d+(?:[.,]\d+)?)\s*(%?)$/);if(!m){alert('Formato non valido');return;}
 var d=parseFloat(m[2].replace(',','.'))*(m[1]==='-'?-1:1);
 var f=function(p){if(p==null)return null;var n=m[3]?p*(1+d/100):p+d;return Math.max(0,Math.round(n*100)/100);};
 var rs=await Promise.all(rows.map(r=>sb.from('menu').update({price_normal:f(r.price_normal),price_maxi:f(r.price_maxi)}).eq('id',r.id)));
 res=rs.find(r=>r.error)||{};
 }else if(op==='del'){if(!confirm('Eliminare definitivamente '+ids.length+' prodotti?'))return;res=await sb.from('menu').delete().in('id',ids);}
 if(res&&res.error)alert('Errore: '+res.error.message);else bpSel.clear();
 await loadMenu();
}
function renderAdminMenu(){
 let total=allMenu.length,activeCount=allMenu.filter(x=>x.active!==false).length,catsCount=new Set(allMenu.map(x=>x.category).filter(Boolean)).size;
 el('menuStats').innerHTML=`
 <div class="stat-box"><span>Totale Prodotti</span><strong>${total}</strong></div>
 <div class="stat-box"><span>Prodotti Attivi</span><strong style="color:var(--green)">${activeCount}</strong></div>
 <div class="stat-box"><span>Nascosti</span><strong style="color:var(--red)">${total-activeCount}</strong></div>
 <div class="stat-box"><span>Categorie</span><strong>${catsCount}</strong></div>`;
 let cats=['Tutti',...new Set(allMenu.map(x=>x.category).filter(Boolean))];
 if(!cats.includes(adminCategory))adminCategory='Tutti';
 let cs=el('adminCategorySelect');
 if(cs)cs.innerHTML=cats.map(c=>{let n=c==='Tutti'?allMenu.length:allMenu.filter(x=>x.category===c).length;return `<option value="${esc(c)}" ${c===adminCategory?'selected':''}>${c==='Tutti'?'📂 Tutte le Categorie':'🍽️ '+esc(c)} (${n})</option>`;}).join('');
 let q=el('adminSearch').value.toLowerCase().trim(),st=el('adminStatusFilter').value,so=(el('adminSort')||{}).value||'cat';
 let list=allMenu.filter(x=>{
 if(adminCategory!=='Tutti'&&x.category!==adminCategory)return false;
 if(st==='active'&&x.active===false)return false;
 if(st==='inactive'&&x.active!==false)return false;
 return bpAdminMatch(x,q);
 });
 let cmp=so==='price'?(a,b)=>(a.price_normal||0)-(b.price_normal||0):(a,b)=>String(a.name).localeCompare(String(b.name),'it');
 if(so!=='cat')list.sort(cmp);
 let listEl=el('adminMenuList');listEl.innerHTML='';bpBulkBar();
 {let nw=1;try{nw=localStorage.getItem('bp_me_ui')!=='0'&&!(window.bpMeOld&&bpMeOld());}catch(e){}if(nw)return;} /* b38.569: مع الشكل الجديد القايمة القديمة مخفية: ما نبنيش 19 ألف عنصر محدش شايفهم */
 if(!list.length){listEl.innerHTML='<div class="panel muted">Nessun prodotto trovato con questi filtri.</div>';return;}
 let ingOpts=getAllKnownIngredients().map(i=>`<option value="${esc(i)}">+ ${esc(i)}</option>`).join('');
 let lastCat=null;
 list.forEach(p=>{
 if(so==='cat'&&adminCategory==='Tutti'&&p.category!==lastCat){
 lastCat=p.category;let grp=list.filter(x=>x.category===lastCat);
 let h=document.createElement('div');h.className='adm-cat';
 h.innerHTML=`<input type="checkbox" class="adm-sel" title="Seleziona tutta la categoria" ${grp.every(x=>bpSel.has(x.id))?'checked':''}><span>${esc(lastCat||'Senza categoria')}</span><small>${grp.length}</small>`;
 h.querySelector('input').onchange=e=>{grp.forEach(x=>e.target.checked?bpSel.add(x.id):bpSel.delete(x.id));renderAdminMenu();};
 listEl.appendChild(h);
 }
 let on=p.active!==false,ings=parseIngredients(p.description),row=document.createElement('div');
 row.className='menu-admin-row'+(on?'':' inactive')+(bpSel.has(p.id)?' sel':'');
 row.innerHTML=`
 <div>
 <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
 <input type="checkbox" class="adm-sel" data-sel ${bpSel.has(p.id)?'checked':''}>
 ${bpThumb(p)}<input class="adm-name" data-name value="${esc(p.name)}" title="Clicca per rinominare">
 ${adminCategory==='Tutti'&&so!=='cat'?`<span class="pill">${esc(p.category||'Senza categoria')}</span>`:''}
 </div>
 <div class="ing-chips">
 ${ings.map((g,k)=>`<span class="ing-chip"><span>${esc(g)}</span><button type="button" title="Rimuovi" data-rem-ing="${k}">×</button></span>`).join('')||'<span class="muted" style="font-size:12px">Nessun ingrediente</span>'}
 <select data-add-ing-select style="width:auto;padding:4px 8px;font-size:12px;font-weight:750;border-radius:99px;background:#eff8ff;color:var(--blue);border:1px dashed #84caff"><option value="">＋ Ingrediente...</option>${ingOpts}</select>
 </div>
 </div>
 <div class="price-inputs">
 <div class="mini-field"><span>Normale (€)</span><input type="number" step="0.10" min="0" data-pnorm value="${p.price_normal!=null?p.price_normal:''}"></div>
 <div class="mini-field"><span>Maxi (€)</span><input type="number" step="0.10" min="0" data-pmaxi placeholder="—" value="${p.price_maxi!=null?p.price_maxi:''}"></div>
 <button type="button" class="btn-sm blue hidden" data-save-price>💾 Salva</button>
 </div>
 <div class="admin-actions">
 <button type="button" class="toggle-pill ${on?'on':'off'}" data-toggle>${on?'✅ Attivo':'🚫 Nascosto'}</button>
 <button type="button" class="secondary btn-sm" data-dup title="Duplica">📄</button>
 <button type="button" class="secondary btn-sm" data-edit>✏️ Modifica</button>
 </div>`;
 let upd=async(patch,msg)=>{let {error}=await sb.from('menu').update(patch).eq('id',p.id);if(error)alert(msg+'\n'+error.message);else await loadMenu();};
 row.querySelector('[data-sel]').onchange=e=>{e.target.checked?bpSel.add(p.id):bpSel.delete(p.id);row.classList.toggle('sel',e.target.checked);bpBulkBar();};
 let nm=row.querySelector('[data-name]');
 nm.onkeydown=e=>{if(e.key==='Enter')nm.blur();if(e.key==='Escape'){nm.value=p.name;nm.blur();}};
 nm.onchange=()=>{let v=nm.value.trim();if(!v){nm.value=p.name;return;}upd({name:v},'Errore rinomina');};
 row.querySelectorAll('[data-rem-ing]').forEach(b=>b.onclick=()=>upd({description:formatIngredients(ings.filter((_,k)=>k!=b.getAttribute('data-rem-ing')))},'Errore ingrediente'));
 row.querySelector('[data-add-ing-select]').onchange=e=>{if(e.target.value)upd({description:formatIngredients([...new Set([...ings,e.target.value])])},'Errore ingrediente');};
 let iN=row.querySelector('[data-pnorm]'),iM=row.querySelector('[data-pmaxi]'),sv=row.querySelector('[data-save-price]');
 let savePrice=()=>{sv.disabled=true;sv.textContent='...';upd({price_normal:iN.value!==''?Number(iN.value):0,price_maxi:iM.value!==''?Number(iM.value):null},'Errore prezzo');};
 [iN,iM].forEach(i=>{i.oninput=()=>sv.classList.remove('hidden');i.onkeydown=e=>{if(e.key==='Enter')savePrice();if(e.key==='Escape'){iN.value=p.price_normal!=null?p.price_normal:'';iM.value=p.price_maxi!=null?p.price_maxi:'';sv.classList.add('hidden');}};});
 sv.onclick=savePrice;
 row.querySelector('[data-toggle]').onclick=()=>upd({active:!on},'Errore cambio stato');
 row.querySelector('[data-dup]').onclick=()=>{openProductModal(p);el('prodId').value='';el('prodName').value=p.name+' (copia)';el('prodModalTitle').textContent='📄 Duplica Prodotto';el('deleteProductBtn').classList.add('hidden');bpVarReset(false);};
 row.querySelector('[data-edit]').onclick=()=>openProductModal(p);
 listEl.appendChild(row);
 });
}

/* ================= MODAL PRODOTTO & INGREDIENTI (CON MENU A TENDINA) ================= */
function renderModalIngChips(){
 let wrap = el('modalIngChips');
 wrap.innerHTML = '';
 if(!modalIngArray.length){
 wrap.innerHTML = '<span class="muted" style="font-size:12px">Nessun ingrediente aggiunto.</span>';
 }else{
 modalIngArray.forEach((ing,idx)=>{
 let s = document.createElement('span');
 s.className = 'ing-chip';
 s.innerHTML = `<span>${esc(ing)}</span> <button type="button">×</button>`;
 s.querySelector('button').onclick = ()=>{
 modalIngArray.splice(idx,1);
 renderModalIngChips();
 };
 wrap.appendChild(s);
 });
 }
 el('prodDesc').value = formatIngredients(modalIngArray);

 let dd = el('modalIngDropdown');
 if(dd){
 let available = getAllKnownIngredients().filter(item => !modalIngArray.map(x=>x.toLowerCase()).includes(item.toLowerCase()));
 dd.innerHTML = `<option value="">📋 + Scegli ingrediente dalla lista (${available.length})...</option>` +
 available.map(item => `<option value="${esc(item)}">+ ${esc(item)}</option>`).join('');
 }
}

function onModalIngDropdownSelect(sel){
 let val = sel.value.trim();
 if(!val) return;
 if(!modalIngArray.includes(val)) modalIngArray.push(val);
 sel.value = '';
 renderModalIngChips();
}

function addModalIng(){
 let val = el('newIngInput').value.trim();
 if(!val)return;
 parseIngredients(val).forEach(x=>{
 if(!modalIngArray.includes(x)) modalIngArray.push(x);
 });
 el('newIngInput').value = '';
 renderModalIngChips();
}

function openProductModal(p){
 setMsg('prodModalMsg','','');
 el('prodModalMsg').className='muted';
 el('newIngInput').value='';
 if(p){
 el('prodModalTitle').textContent='✏️ Modifica Prodotto & Ingredienti';
 el('prodId').value=p.id;
 el('prodName').value=p.name||'';
 el('prodCat').value=p.category||'';
 el('prodCatSelect').value=p.category||'';
 modalIngArray = parseIngredients(p.description||'');
 el('prodPriceNorm').value=p.price_normal!=null?p.price_normal:'';
 el('prodPriceMaxi').value=p.price_maxi!=null?p.price_maxi:'';
 el('prodActive').checked=p.active!==false;
 el('deleteProductBtn').classList.remove('hidden');
 }else{
 el('prodModalTitle').textContent='Nuovo Prodotto';
 el('prodId').value='';
 el('prodName').value='';
 let defaultCat = adminCategory!=='Tutti'?adminCategory:(category!=='Tutti'?category:'Pizze');
 el('prodCat').value=defaultCat;
 el('prodCatSelect').value=defaultCat;
 modalIngArray = [];
 el('prodPriceNorm').value='';
 el('prodPriceMaxi').value='';
 el('prodActive').checked=true;
 el('deleteProductBtn').classList.add('hidden');
 }
 renderModalIngChips();
 bpVarReset(!!p);
 el('productModal').classList.remove('hidden');
}

function closeProductModal(){el('productModal').classList.add('hidden');}

var bpVars=[];
function bpVarReset(isEdit){bpVars=[];el('bpVarTitle').textContent=isEdit?'➕ Crea altre varianti di questo prodotto (come prodotti separati)':'🧩 Varianti (ogni variante = prodotto separato)';bpVarRender();}
function bpVarAdd(){var i=el('bpVarInput');String(i.value).split(/[,،;\n|]+/).map(x=>x.trim()).filter(Boolean).forEach(x=>{if(!bpVars.some(v=>v.label.toLowerCase()===x.toLowerCase()))bpVars.push({label:x,pn:'',pm:''});});i.value='';bpVarRender();i.focus();}
function bpVarRender(){
 var base=(el('prodName').value||'').trim()||'…',w=el('bpVarList'),pn=el('prodPriceNorm').value,pm=el('prodPriceMaxi').value;
 w.innerHTML=bpVars.map((v,k)=>`<div class="bp-var"><b>${esc(base+' '+v.label)}</b><input type="number" step="0.10" min="0" data-k="${k}" data-f="pn" placeholder="${pn||'Norm.'}" value="${v.pn}"><input type="number" step="0.10" min="0" data-k="${k}" data-f="pm" placeholder="${pm||'Maxi'}" value="${v.pm}"><button type="button" class="secondary btn-sm" data-rm="${k}">×</button></div>`).join('');
 w.querySelectorAll('input').forEach(i=>i.oninput=()=>{bpVars[i.dataset.k][i.dataset.f]=i.value;});
 w.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{bpVars.splice(b.dataset.rm,1);bpVarRender();});
}
el('prodName').addEventListener('input',bpVarRender);
function bpWithIds(rows){
 var max=0;allMenu.forEach(x=>{var n=Number(x.id);if(isFinite(n)&&n>max)max=n;});
 return rows.map(r=>Object.assign({id:++max},r));
}
async function doSaveProduct(){
 if(el('newIngInput').value.trim())addModalIng();
 if(el('bpVarInput').value.trim())bpVarAdd();
 var id=el('prodId').value,name=el('prodName').value.trim(),cat=el('prodCat').value.trim()||'Altro',desc=formatIngredients(modalIngArray);
 var pn=el('prodPriceNorm').value!==''?Number(el('prodPriceNorm').value):null,pm=el('prodPriceMaxi').value!==''?Number(el('prodPriceMaxi').value):null,active=el('prodActive').checked;
 if(!name||(pn===null&&(id||!bpVars.length))){setMsg('prodModalMsg','Inserisci almeno Nome e Prezzo Normale.','error');return;}
 var num=(x,d)=>x!==''&&x!=null?Number(x):d;
 var rows=bpVars.map(v=>({name:name+' '+v.label,category:cat,description:desc,price_normal:num(v.pn,pn),price_maxi:num(v.pm,pm),active}));
 if(rows.some(r=>r.price_normal===null)){setMsg('prodModalMsg','Inserisci il prezzo normale (base o per ogni variante).','error');return;}
 var ex=new Set(allMenu.map(x=>(x.category+'|'+x.name).toLowerCase()));
 var dup=rows.filter(r=>ex.has((r.category+'|'+r.name).toLowerCase()));
 if(dup.length&&!confirm('Esistono già: '+dup.map(r=>r.name).join(', ')+'\nCrearli comunque?'))return;
 el('saveProductBtn').disabled=true;
 var res;
 if(id){res=await sb.from('menu').update({name,category:cat,description:desc,price_normal:pn,price_maxi:pm,active}).eq('id',id);if(!res.error&&rows.length)res=await sb.from('menu').insert(bpWithIds(rows));}
 else res=await sb.from('menu').insert(bpWithIds(rows.length?rows:[{name,category:cat,description:desc,price_normal:pn,price_maxi:pm,active}]));
 el('saveProductBtn').disabled=false;
 if(res.error)setMsg('prodModalMsg','Errore Supabase: '+res.error.message,'error');
 else{closeProductModal();adminCategory=cat;await loadMenu();}
}

async function doDeleteProduct(){
 let id=el('prodId').value;
 if(!id)return;
 if(!confirm('Vuoi davvero eliminare definitivamente questo prodotto dal menu?'))return;
 let {error}=await sb.from('menu').delete().eq('id',id);
 if(error){
 setMsg('prodModalMsg','Impossibile eliminare (disattivalo invece!): '+error.message,'error');
 }else{
 closeProductModal();
 await loadMenu();
 }
}

/* ================= MODAL CATEGORIE ================= */
function openCategoryModal(){
 setMsg('catModalMsg','','');
 el('catModalMsg').className='muted';
 el('newCatName').value='';
 el('newCatFirstProd').value='';
 el('newCatPrice').value='';
 el('newCatDesc').value='';
 el('renameCatInput').value='';
 el('categoryModal').classList.remove('hidden');
}

function toggleCatModalMode(){
 let mode = el('catActionType').value;
 el('catNewBox').classList.toggle('hidden', mode!=='new');
 el('catRenameBox').classList.toggle('hidden', mode!=='rename');
}

async function doSaveCategory(){
 let mode = el('catActionType').value;
 if(mode==='new'){
 let catName = el('newCatName').value.trim();
 let prodName = el('newCatFirstProd').value.trim();
 let price = el('newCatPrice').value!==''?Number(el('newCatPrice').value):null;
 let desc = el('newCatDesc').value.trim();
 if(!catName || !prodName || price===null){
 setMsg('catModalMsg','Compila Nome Categoria, Primo Prodotto e Prezzo!','error');
 return;
 }
 let {error} = await sb.from('menu').insert(bpWithIds([{
 name:prodName,
 category:catName,
 description:desc,
 price_normal:price,
 active:true
 }]));
 if(error){setMsg('catModalMsg','Errore: '+error.message,'error');return;}
 adminCategory = catName;
 category = catName;
 el('categoryModal').classList.add('hidden');
 await loadMenu();
 }else{
 let oldCat = el('oldCatSelect').value;
 let newCat = el('renameCatInput').value.trim();
 if(!oldCat || !newCat){
 setMsg('catModalMsg','Inserisci il nuovo nome della categoria!','error');
 return;
 }
 let {error} = await sb.from('menu').update({category:newCat}).eq('category',oldCat);
 if(error){setMsg('catModalMsg','Errore: '+error.message,'error');return;}
 adminCategory = newCat;
 category = newCat;
 el('categoryModal').classList.add('hidden');
 await loadMenu();
 }
}

/* ================= MAPPA CONSEGNE MULTI-STOP (GOOGLE MAPS) ================= */
/* b38.424: il paese si riconosce solo DOPO il civico o la virgola: «Via Lodi 5» o «Via Tavazzano» sono vie, non paesi */
function bpAddrTown(raw){
 var a=String(raw||'').toLowerCase().trim(); if(!a) return '';
 var towns=((bpTenantGeo().knownCities)||[]).map(function(c){return String(c).toLowerCase();});
 if(TPL_CITY) towns.unshift(TPL_CITY.toLowerCase());
 towns.sort(function(x,y){return y.length-x.length;});
 var tail='', ci=a.indexOf(',');
 if(ci>=0) tail=a.slice(ci+1);
 else { var m=a.match(/^.*\d+\s*(?:\/\s*[a-z0-9]+|bis|[a-z](?![a-zà-ù]))?/); if(m) tail=a.slice(m[0].length); }
 for(var i=0;i<towns.length;i++){
  var re=new RegExp('(^|[^a-zà-ù])'+towns[i].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'($|[^a-zà-ù])');
  if(re.test(tail)) return towns[i];
  if(ci<0 && !tail && a.slice(-towns[i].length-1)===' '+towns[i] && !/(^|\s)(via|viale|v\.|piazza|piazzale|corso|vicolo|largo|strada)\s+$/.test(a.slice(0,a.length-towns[i].length))) return towns[i];
 }
 return '';
}
function normalizeDeliveryAddress(rawAddr){
 let a = String(rawAddr||'').trim();
 if(!a) return '';
 let lower = a.toLowerCase();
 let hasCity = !!bpAddrTown(a) || /\b\d{5}\b/.test(a);
 if(!hasCity) return TPL_ADDR_SUFFIX ? `${a}, ${TPL_ADDR_SUFFIX}` : (lower.includes('italia') ? a : `${a}, Italia`);
 if(!lower.includes('italia')) return `${a}, Italia`;
 return a;
}
/* distanza massima credibile dal locale: stretta per il paese del locale, larga se l'indirizzo nomina un altro paese */
function bpPinMaxKm(addr){
 var t=bpAddrTown(addr), cap=(String(addr||'').match(/\b\d{5}\b/)||[])[0];
 var other=(t && t!==String(TPL_CITY||'').toLowerCase()) || (cap && cap!==String(TPL_CFG.get('restaurant.postalCode','')||cap));
 /* paese del locale: 2,5 km (il paese vicino dista circa 3 km) */
 return other ? (Number(TPL_CFG.get('maps.maxKm',15))||15) : Math.min(Number(TPL_CFG.get('maps.warnKm',4))||4, 2.5);
}
function bpKmShop(lat,lng){
 var la=Number(TPL_CFG.get('restaurant.shopLat',0))||0, ln=Number(TPL_CFG.get('restaurant.shopLng',0))||0;
 if(!la||!ln) return null;
 var k=Math.PI/180, dx=(lng-ln)*k*Math.cos(la*k), dy=(lat-la)*k; return 6371*Math.sqrt(dx*dx+dy*dy);
}
/* UNICA destinazione per tutti i tasti di navigazione: punto salvato se credibile, altrimenti via ufficiale + paese */
function bpNavDest(o){
 var addr=String((o&&o.address)||'').trim(), km=null, bad=false;
 if(o&&o.dest_lat!=null&&o.dest_lng!=null){
  km=bpKmShop(Number(o.dest_lat),Number(o.dest_lng));
  if(km===null||km<=bpPinMaxKm(addr)) return {q:o.dest_lat+','+o.dest_lng, pin:true, km:km, bad:false};
  bad=true;
 }
 var a=addr; try{ if(window.__bpGeoTest) a=window.__bpGeoTest.canon(addr); }catch(e){}
 return {q:normalizeDeliveryAddress(a), pin:false, km:km, bad:bad};
}

function toggleOrderInRoute(orderId){
 let idx = selectedRouteOrderIds.indexOf(orderId);
 if(idx >= 0) selectedRouteOrderIds.splice(idx, 1);
 else selectedRouteOrderIds.push(orderId);
 renderOrders();
}

function selectReadyDeliveries(){
 let openDeliveries = orders.filter(o=>{
 let st = normStatus(o.status);
 let isCons = String(o.order_type||'').toLowerCase().includes('consegna') || String(o.order_type||'').toLowerCase().includes('domicilio');
 return isCons && o.address && ['Pronto','In consegna','In preparazione','Nuovo'].includes(st) && !['Completato','Annullato'].includes(st);
 });
 let readyOnly = openDeliveries.filter(o=>['Pronto','In consegna'].includes(normStatus(o.status)));
 let targetList = readyOnly.length ? readyOnly : openDeliveries;
 if(!targetList.length){
 alert('Nessun ordine di consegna con indirizzo trovato tra gli ordini aperti.');
 return;
 }
 let sortedTargets = sortOpenOrdersList(targetList);
 selectedRouteOrderIds = sortedTargets.map(o=>o.id);
 renderOrders();
}

function clearRouteSelection(){
 selectedRouteOrderIds = [];
 renderOrders();
}

function moveRouteStop(idx, dir){
 let targetIdx = idx + dir;
 if(targetIdx < 0 || targetIdx >= selectedRouteOrderIds.length) return;
 let tmp = selectedRouteOrderIds[idx];
 selectedRouteOrderIds[idx] = selectedRouteOrderIds[targetIdx];
 selectedRouteOrderIds[targetIdx] = tmp;
 renderOrders();
}

var bpRsOpen = new Set(); /* tappe aperte: di default tutte chiuse */
function bpRsAll(){
 var rows = document.querySelectorAll('#routeStopsList .route-stop-item'), open = ![].some.call(rows, function(r){ return r.classList.contains('rs-open'); });
 bpRsOpen.clear(); if(open) selectedRouteOrderIds.forEach(function(id){ bpRsOpen.add(id); });
 [].forEach.call(rows, function(r){ r.classList.toggle('rs-open', open); });
}
function renderRouteBuilder(){
 selectedRouteOrderIds = selectedRouteOrderIds.filter(id => orders.some(o=>o.id===id && o.address));
 let box = el('routeBuilderBox');
 if(!selectedRouteOrderIds.length){
 box.classList.add('hidden');
 return;
 }
 box.classList.remove('hidden');
 el('routeCount').textContent = selectedRouteOrderIds.length;

 let listEl = el('routeStopsList');
 listEl.innerHTML = '';
 let rsBox = el('routeRestoBox'); if(!rsBox){ rsBox = document.createElement('div'); rsBox.id = 'routeRestoBox'; listEl.parentNode.insertBefore(rsBox, listEl); }
 rsBox.innerHTML = window.bpRestoSum ? bpRestoSum(selectedRouteOrderIds.map(id => orders.find(x => x.id === id)).filter(Boolean)) : ''; /* b38.472: الباقي اللي يتاخد مع الجيرو */
 selectedRouteOrderIds.forEach((id, idx)=>{
 let o = orders.find(x=>x.id===id);
 if(!o) return;
 let u = getOrderUrgencyMeta(o);
 let row = document.createElement('div');
 row.className = 'route-stop-item';
 row.innerHTML = `
 <div class="rs-main"><div class="rs-head" data-rs-toggle><span class="route-stop-num">${idx+1}</span>
 <strong>#${o.id} · ${esc(bpNm(o))}</strong>
 <span class="rs-tot">${euro(o.total)}</span><span class="rs-caret">▾</span>
 </div>
 <div class="rs-mini"><div class="rs-info" data-rs-toggle>
 <div class="rs-line"><span class="pill ${u.badgeClass}">${esc(u.badgeText)}</span>${bpGiroPay(o, true)}</div>
 <div class="rs-ad1">📍 ${esc(o.address||'—')}</div></div>
 ${o.address ? `<a class="rs-q rs-qnav" aria-label="Naviga" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(bpNavDest(o).q)}&travelmode=driving&dir_action=navigate" target="_blank" rel="noopener">🧭</a>` : ''}${o.phone ? `<a class="rs-q rs-qtel" aria-label="Chiama" href="tel:${esc(String(o.phone).replace(/[^\d+]/g,''))}">📞</a>` : ''}<button type="button" class="rs-q rs-qdone" data-done aria-label="Consegnato · تم التسليم" title="Consegnato · تم التسليم" style="border:0;background:#16a34a;color:#fff;font-weight:900;padding:0">✅</button>
 </div>
 ${(function(){ try{ var g = bpGoSummary(itemsByOrder.get(o.id) || []), k = window.bpBag && bpBag.ok(o.id), nt = window.bpBag ? bpBag.note(o) : ''; return (g.length ? '<div class="rs-go' + (k ? ' bag-ok' : '') + '" data-bag="' + esc(o.id) + '">🛍️ <span dir="ltr" style="unicode-bidi:isolate">' + g.map(esc).join(' + ') + '</span><b class="rs-gk">' + (k ? '✅' : '☐') + '</b></div>' : '') + (nt ? '<div class="rs-note" data-rs-toggle>📝 ' + esc(nt) + '</div>' : ''); }catch(e){ return ''; } })()}
 ${window.bpDelBar && (o.status==='In consegna' || String(o.order_type||'').toLowerCase().indexOf('consegna')>=0) ? bpDelBar(o, {nodone:1}) : ''}
 <div class="rs-more">
 <div class="rs-contact">${o.address ? `<a class="rs-addr" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(bpNavDest(o).q)}" target="_blank" rel="noopener" title="Apri in Maps · افتح الخريطة">📍 ${esc(o.address)}</a>` : ''}</div>
 <div class="route-stop-controls">
 <button type="button" title="Sposta su" ${idx===0?'disabled':''} data-up>⬆️</button>
 <button type="button" title="Sposta giù" ${idx===selectedRouteOrderIds.length-1?'disabled':''} data-down>⬇️</button>
 <button type="button" title="Rimuovi dal giro" style="color:var(--red)" data-rem>✖</button>
 </div>
 </div>
 </div>
 `;
 row.classList.toggle('rs-open', bpRsOpen.has(o.id));
 row.querySelectorAll('[data-rs-toggle]').forEach(function(t){ t.onclick = function(){ var on = !bpRsOpen.has(o.id); if(on) bpRsOpen.add(o.id); else bpRsOpen.delete(o.id); row.classList.toggle('rs-open', on); }; });
 row.querySelectorAll('[data-bag]').forEach(function(b){ b.onclick = function(ev){ ev.stopPropagation(); var v = window.bpBag ? bpBag.toggle(o.id) : false; b.classList.toggle('bag-ok', v); var k = b.querySelector('.rs-gk'); if(k) k.textContent = v ? '✅' : '☐'; }; });
 row.querySelector('[data-done]').onclick = function(ev){ ev.stopPropagation(); bpGiroDeliver(o, ev.currentTarget); };
 row.querySelector('[data-up]').onclick = ()=>moveRouteStop(idx, -1);
 row.querySelector('[data-down]').onclick = ()=>moveRouteStop(idx, 1);
 row.querySelector('[data-rem]').onclick = ()=>toggleOrderInRoute(id);
 listEl.appendChild(row);
 });
}

/* b38.323+: «Consegnato» direttamente dal giro, con conferma incasso (contanti / POS / gia' pagato) */
async function bpGiroDeliver(o, btn){
 /* b38.327: contanti/carta -> stessa schermata di «Come ha pagato?» della modalita' auto (livello 25 di updateOrderStatus); gia' pagato -> conferma semplice */
 var k = '', paid = false; try{ k = bpPayKind(o.payment_method); }catch(e){} try{ paid = BP_PAID_RE.test(String(o.notes || '')); }catch(e){}
 var name = '#' + o.id + ' · ' + (bpNm(o));
 if(!((k === 'cash' || k === 'card') && !paid) && !confirm('✅ Consegnato?\nتم التسليم؟\n\n' + name)) return;
 try{
  if(btn) btn.disabled = true;
  var r = await updateOrderStatus(o.id, 'Completato');
  if(btn) btn.disabled = false;
  if(r === false) return;
  if(selectedRouteOrderIds.indexOf(o.id) >= 0) toggleOrderInRoute(o.id);
 }
 catch(e){ console.warn('[giro-done]', e); if(btn) btn.disabled = false; alert('Errore · حصل خطأ، جرّب تاني'); }
}
function openGoogleMapsMultiRoute(){
 let stops = selectedRouteOrderIds
 .map(id => orders.find(x=>x.id===id))
 .filter(Boolean)
 .map(o => o.address ? bpNavDest(o).q : '')
 .filter(Boolean);

 if(!stops.length){
 alert('Seleziona almeno un ordine con indirizzo di consegna!');
 return;
 }

 let origin = encodeURIComponent(PIZZERIA_ORIGIN);
 let destination = encodeURIComponent(PIZZERIA_ORIGIN);
 let waypoints = stops.map(s => encodeURIComponent(s)).join('|');
 let mapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&waypoints=${waypoints}&travelmode=driving`;
 window.open(mapsUrl, '_blank');
}

async function markRouteInConsegna(){
 if(!selectedRouteOrderIds.length) return;
 let {error} = await sb.from('orders').update({status:'In consegna'}).in('id', selectedRouteOrderIds);
 if(error) alert('Errore aggiornamento stato: ' + error.message);
 else await loadOrders();
}

/* ================= GESTIONE ORDINI ================= */
async function _loadOrdersNow(){
 if(!sb)return;
 try{
 let {data,error}=await sb.from('orders').select('*').gte('created_at', new Date(Date.now()-4*86400000).toISOString()).order('created_at',{ascending:false}).limit(250);
 if(error){console.error(error);return;}
 let incoming = data||[];
 try{ if(window.BP_ROLE === 'driver'){ incoming = incoming.filter(function(o){ var tb=''; try{ tb = bpTableNo(o); }catch(e){} return !tb && /consegna|domicilio/i.test(String(o.order_type||'')); }); }
  if(window.bpAccFilter && window.BP_ROLE !== 'manager') incoming = window.bpAccFilter(incoming); }catch(e){ console.warn('[bp] acc src', e); }
 if(firstOrdersLoadDone){
 let newOnes = incoming.filter(o => !knownOrderIds.has(o.id));
 if(newOnes.length) triggerNewOrderNotification(newOnes[0]);
 }
 incoming.forEach(o => knownOrderIds.add(o.id));
 firstOrdersLoadDone = true;

 orders = incoming;
 window.__bpLastSync = Date.now();
 let ids=orders.map(o=>o.id);
 /* جلب تدريجي: الأصناف تُجلب فقط للطلبات الجديدة/المعدّلة أو التي لا أصناف محفوظة لها */
 const __ver = window.__bpItemsVer || (window.__bpItemsVer = new Map());
 const __fp = o => [o.updated_at,o.status,o.total,o.payment_method,o.notes,o.address,o.customer_name].join('|');
 const __idSet = new Set(ids);
 Array.from(itemsByOrder.keys()).forEach(k=>{ if(!__idSet.has(k)){ itemsByOrder.delete(k); __ver.delete(k); } });
 const __need = orders.filter(o=>{ const c=itemsByOrder.get(o.id); return !c || !c.length || __ver.get(o.id)!==__fp(o); }).map(o=>o.id);
 if(__need.length){
 let {data:allItems,error:__ie}=await sb.from('order_items').select('*').in('order_id',__need);
 if(!__ie){
 __need.forEach(id=>itemsByOrder.set(id,[]));
 (allItems||[]).forEach(it=>{ itemsByOrder.get(it.order_id).push(it); });
 orders.forEach(o=>{ if(__need.indexOf(o.id)>=0) __ver.set(o.id,__fp(o)); });
 }
 }
 rebuildCustomerDirectoryFromOrders(orders);
 renderOrders();
 renderCassaReport();
 try{ if(window.bpV38) window.bpV38.reconcile(); }catch(e){ bpWarn(e); }
 }catch(e){ bpWarn(e); }
}

/* b20: bpLoadOrdersCore = _loadOrdersNow con raggruppamento delle chiamate ravvicinate (ex patch v25-debounce); loadOrders e' il punto d'ingresso piu' sotto */
var __loWaiters = [], __loTimer = null, __loRunning = false, __loRerun = false;
function __loSchedule(){ if(__loTimer) clearTimeout(__loTimer); __loTimer = setTimeout(__loFlush, 150); }
function __loFlush(){
 __loTimer = null;
 if(__loRunning){ __loRerun = true; return; }
 __loRunning = true; var w = __loWaiters; __loWaiters = [];
 Promise.resolve().then(function(){ return _loadOrdersNow(); }).catch(function(){}).then(function(){
 __loRunning = false; w.forEach(function(r){ r(); });
 if(__loRerun || __loWaiters.length){ __loRerun = false; __loSchedule(); }
 });
}
function bpLoadOrdersCore(){ return new Promise(function(res){ __loWaiters.push(res); __loSchedule(); }); }

/* b20: loadOrders: punto d'ingresso unico = core (raggruppamento 150 ms) + hook dopo il caricamento (ex wrapper: hydrate offline / saveCaches) */
window.bpLoadOrdersAfter = window.bpLoadOrdersAfter || [];
async function loadOrders(){
  await bpLoadOrdersCore();
  var hs=window.bpLoadOrdersAfter;
  for(var i=0;i<hs.length;i++){ try{ hs[i](); }catch(e){ bpWarn(e); } }
}

function normStatus(s){
 let v=String(s||'Nuovo').trim().toLowerCase();
 if(v.includes('prep'))return 'In preparazione';
 if(v.includes('pront'))return 'Pronto';
 if(v.includes('consegn'))return 'In consegna';
 if(v.includes('complet'))return 'Completato';
 if(v.includes('annull'))return 'Annullato';
 return 'Nuovo';
}

function statusClass(s){
 let v=normStatus(s);
 if(v==='Nuovo')return 'st-nuovo';
 if(v==='In preparazione')return 'st-prep';
 if(v==='Pronto')return 'st-pronto';
 if(v==='In consegna')return 'st-consegna';
 if(v==='Completato')return 'st-completato';
 if(v==='Annullato')return 'st-annullato';
 return '';
}

function renderStatusFilters(openList){
 let futureCount = openList.filter(o => getOrderUrgencyMeta(o).type === 'future').length;
 openList = openList.filter(o => getOrderUrgencyMeta(o).type !== 'future');
 let urgentCount = openList.filter(o => {
 let u = getOrderUrgencyMeta(o);
 return u.isOverdue || u.type === 'soon' || u.type === 'asap';
 }).length;

 let counts={
 'Tutti':openList.length,
 'Urgenti':urgentCount,
 'Nuovo':openList.filter(o=>normStatus(o.status)==='Nuovo').length,
 'In preparazione':openList.filter(o=>normStatus(o.status)==='In preparazione').length,
 'Pronto':openList.filter(o=>normStatus(o.status)==='Pronto').length,
 'In consegna':openList.filter(o=>normStatus(o.status)==='In consegna').length,
 'Prenotati':futureCount
 };
 let defs=[
 {id:'Tutti',label:'Tutti'},
 {id:'Urgenti',label:'🔥 Urgenti / Subito'},
 {id:'Nuovo',label:'🔵 Nuovi'},
 {id:'In preparazione',label:'🟠 In preparazione'},
 {id:'Pronto',label:'🟢 Pronti'},
 {id:'In consegna',label:'🟣 In consegna'},
 {id:'Prenotati',label:'📅 Prenotati'}
 ];
 let wrap=el('statusFilters');wrap.innerHTML='';
 defs.forEach(f=>{
 let b=document.createElement('button');
 b.type='button';
 b.className=statusFilter===f.id?'active':'';
 b.innerHTML=`<span>${f.label}</span><span class="badge-count">${counts[f.id]||0}</span>`;
 b.onclick=()=>{statusFilter=(statusFilter===f.id&&f.id!=='Tutti')?'Tutti':f.id;renderOrders();};
 wrap.appendChild(b);
 });
}

/* Estensioni che disegnano elementi extra dopo renderOrders (radar cucina, pulsanti stato, WhatsApp, pagamento, rider) */
var __renderOrdersHooks = [];

/* b21: filtri della lista ordini (prima erano 3 wrapper: accesso staff -> autista -> viewer).
   bpAddOrdersFilter(at, fn): fn(list) ritorna undefined (nessun effetto) oppure {orders?, post?, leave?}.
   Ordine fisso per `at` (10 accesso, 20 autista, 30 viewer). post() gira dopo il core (in ordine inverso),
   leave() sempre nel finally (in ordine inverso), poi `orders` torna alla lista completa. */
var bpRenderOrdersFilters = [];
function bpAddOrdersFilter(at, fn){
 var i = 0; while(i < bpRenderOrdersFilters.length && bpRenderOrdersFilters[i].at <= at) i++;
 bpRenderOrdersFilters.splice(i, 0, {at: at, fn: fn});
}
var __bpRoIn = 0;
function renderOrders(){
 if(__bpRoIn) return bpRenderOrdersCore.apply(this, arguments); /* chiamata annidata: come prima, nessun filtro */
 var full = orders, done = [];
 __bpRoIn++;
 try{
  for(var i = 0; i < bpRenderOrdersFilters.length; i++){
   var t = bpRenderOrdersFilters[i].fn(orders);
   if(t){ done.push(t); if(Array.isArray(t.orders)) orders = t.orders; }
  }
  var rv = bpRenderOrdersCore.apply(this, arguments);
  for(var j = done.length - 1; j >= 0; j--){ if(done[j].post){ try{ done[j].post(); }catch(e){ console.warn('[bp] renderOrders post', e); } } }
  return rv;
 } finally {
  orders = full;
  for(var k = done.length - 1; k >= 0; k--){ if(done[k].leave){ try{ done[k].leave(); }catch(e){ console.warn('[bp] renderOrders leave', e); } } }
  __bpRoIn--;
 }
}

function formatScheduledBadge(o){
  if((o.is_scheduled || o.isScheduled) && o.scheduled_at){
    var d = new Date(o.scheduled_at);
    var label = d.toLocaleDateString('it-IT') + ' ' + d.toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'});
    return '<span class="pill st-prep" style="background:#8b5cf6;color:#fff;font-weight:900">📅 '+label+'</span>';
  }
  return '';
}

function bpRenderOrdersCore(){
 let rawOpenList = orders.filter(o=>!['Completato','Annullato'].includes(normStatus(o.status)));
 let sortedOpenList = sortOpenOrdersList(rawOpenList);

 el('openCountBadge').textContent = sortedOpenList.filter(o=>getOrderUrgencyMeta(o).type !== 'future').length;
 checkUrgentOrdersAlert(sortedOpenList);
 renderRouteBuilder();
 renderStatusFilters(sortedOpenList);

 let filteredOpen = sortedOpenList.filter(o=>{
 let st = normStatus(o.status);
 let __fut = getOrderUrgencyMeta(o).type === 'future';
 if(statusFilter === 'Prenotati') return __fut;
 if(__fut) return false;
 if(statusFilter === 'Tutti') return true;
 if(statusFilter === 'Urgenti'){
 let u = getOrderUrgencyMeta(o);
 return u.isOverdue || u.type === 'soon' || u.type === 'asap';
 }
 return st === statusFilter;
 });

 renderOrderList('openOrders', filteredOpen, true);
 renderOrderList('allOrders', orders, false);
 try{ renderKitchen(); }catch(e){ bpWarn(e); }
 __renderOrdersHooks.forEach(function(h){
 try{ h(); }catch(e){ console.warn('[bp] renderOrders hook', e); }
 });
}

/* ingredienti sotto ogni articolo nelle card ordine: pizza = 🍅🧀 + resto, panini/altro = elenco */
function bpCardIngHtml(parsed){
 try{
  if(!parsed || bpGustiInfo(parsed.baseName)) return '';
  var nm = String(parsed.baseName||'').replace(/^men[uù]\s+/i,'').trim().toLowerCase();
  var p = allMenu.find(function(x){ return String(x.name).toLowerCase() === nm; });
  if(!p || !p.description) return '';
  var removed = (parsed.mods||[]).filter(function(m){ return /^senza\s/i.test(m); }).map(function(m){ return m.replace(/^senza\s+/i,'').trim().toLowerCase(); });
  var list = parseIngredients(p.description).filter(function(b){ return removed.indexOf(String(b).toLowerCase().trim()) < 0; });
  if(!list.length) return '';
  var isPz = false; try{ isPz = getProductKind(p) === 'pizza'; }catch(e){ isPz = /pizz/i.test(String(p.category||'')); }
  var lg = '', rest = list;
  if(isPz){ /* emoji solo per pomodoro/mozzarella di base: i primi 2 ingredienti della pizza */
   var t = false, m = false, keep = [];
   list.forEach(function(b, idx){ var k = idx < 2 ? bpIngKind(b) : ''; if(k === 't' && !t){ t = true; } else if(k === 'm' && !m){ m = true; } else keep.push(b); });
   lg = (t ? '🍅' : '') + (m ? '🧀' : ''); rest = keep;
  }
  rest = rest.join(', ');
  if(!lg && !rest) return '';
  return '<div class="oc-ing">' + (lg ? '<span class="gx-ico">' + lg + '</span> ' : '') + esc(rest) + '</div>';
 }catch(e){ return ''; }
}
function renderOrderItemLineWithIcons(i){
 let parsed = splitProductAndMods(i.product_name);
 let soloKeep = null; try{ soloKeep = bpSoloKeepOf(parsed); }catch(e){ bpWarn(e); }
 let __isMenuRow = !!(window.bpIsMenu&&bpIsMenu(parsed)), __dsp = __isMenuRow ? bpDrinkOf(bpMenuStrip(parsed).mods) : {drink: '', mods: parsed.mods};
 let modsHtml = (__isMenuRow?{mods: __dsp.mods}:parsed).mods.map(m=>{
 let ml = m.toLowerCase();
 if(/^\+?\s*solo\b/i.test(m)) return soloKeep ? '' : `<span class="pill" style="font-size:12px;padding:1px 8px;background:#111;color:#fff;font-weight:900">${window.bpKebabIcon?bpKebabIcon():"🥩"} SOLO CARNE</span>`;
 if(soloKeep && ml.startsWith('senza')) return '';
 if(ml.startsWith('senza')){
 let ingName = m.replace(/^senza\s+/i,'').trim();
 return `<span class="pill st-annullato" style="font-size:11px;padding:1px 6px">🚫 Senza ${esc(ingName)}</span>`;
 }
 if(ml.startsWith('+')){
 let ingName = m.replace(/^\+\s*/,'').trim();
 return `<span class="pill st-pronto" style="font-size:11px;padding:1px 6px">${(window.bpDietIco&&bpDietIco(ingName))||'➕'} ${esc(ingName)}</span>`;
 }
 return `<span class="pill st-prep" style="font-size:11px;padding:1px 6px">${esc(m)}</span>`;
 }).join(' ');
 try{ if(soloKeep) modsHtml = '<span class="pill" style="font-size:12px;padding:1px 8px;background:#111;color:#fff;font-weight:900">' + (window.bpKebabIcon ? bpKebabIcon() : "🥩") + ' ' + esc(bpSoloText(soloKeep)) + '</span> ' + modsHtml; }catch(e){ bpWarn(e); }
 if(__dsp.drink) modsHtml += ' <span class="muted" style="display:block;font-size:11px;font-weight:800">🥤 ' + esc(__dsp.drink) + '</span>';

 return `
 <div class="order-item-line">
 <div>
 <strong><span class="bp-qty">${i.quantity} ×</span>${bpNameHtml((window.bpIsMenu&&bpIsMenu(parsed)?'Menu ':'')+parsed.baseName)}</strong> ${bpIsInt(i.product_name) ? bpIntTag(i.size) : `<span class="muted">(${esc(i.size)})</span>`}${(function(){ try{ var lb = bpCompletoLabel(i); return lb ? ' <span class="kr-completo" style="font-weight:900;white-space:nowrap">(' + lb + ')</span>' : ''; }catch(e){ return ''; } })()}
 ${bpCardIngHtml(parsed)}
 ${modsHtml ? `<div style="margin-top:3px;display:flex;gap:4px;flex-wrap:wrap">${modsHtml}</div>` : ''}
 ${i._bpNote && i._bpNote.length ? `<div class="order-note" style="margin-top:4px">📝 ${esc(i._bpNote.join(' · '))}</div>` : ''}
 </div>
 <span>${euro(i.line_total)}</span>
 </div>
 `;
}

/* v-card: articoli della scheda ordine (Ordini aperti + Storico) raggruppati come lo scontrino termico:
   PIZZE / PANINI / DOLCI / BUSTINE / FRITTI / BEVANDE (con conteggio) + extra/servizio + CONTROLLO BORSA */
function bpCardGroupedItems(items){
 try{
  var G = {pizza: [], panino: [], box: [], dolce: [], bustina: [], fritto: [], bevanda: [], servizio: []};
  items.forEach(function(i){
   var w = {k: 'panino'}; try{ w = bpWorkCat(i); }catch(e){}
   var k = w.panz ? 'fritto' : (w.box ? 'box' : (G[w.k] ? w.k : 'panino'));
   G[k].push(i);
  });
  var q = function(a){ return a.reduce(function(n, i){ return n + Number(i.quantity||1); }, 0); };
  var sec = function(ico, title, n, arr, extra){
   if(!arr.length) return '';
   return '<div class="rc-sec bp-card-sec"><div class="rc-sec-h"><span>' + ico + ' ' + title + '</span><span>' + n + '</span></div>' +
    arr.map(renderOrderItemLineWithIcons).join('') + (extra || '') + '</div>';
  };
  var FP = {total: 0}; try{ FP = bpFriedPlan(items); }catch(e){}
  var fxt = '';
  if(FP.pizza && FP.pizza.n) fxt += '<div class="bp-card-fx">🍕 + PATATINE SU PIZZA × ' + FP.pizza.n + ' (da friggere)</div>';
  if(FP.menu && FP.menu.n) fxt += '<div class="bp-card-fx">🍟🥤 patatine dei menu × ' + FP.menu.n + '</div>';
  var out = '';
  out += sec('🍕', 'PIZZE', q(G.pizza), G.pizza);
  out += sec('🥙', 'PANINI &amp; PIADINE', q(G.panino), G.panino);
  out += sec('🥡', 'VASCHETTE &amp; BOX', q(G.box), G.box);
  out += sec('🍰', 'DOLCI', q(G.dolce), G.dolce);
  out += sec('🧂', 'BUSTINE', q(G.bustina), G.bustina);
  if(G.fritto.length || fxt) out += sec('🍟', 'FRITTI · DA FRIGGERE', (FP.total || q(G.fritto)), G.fritto, fxt);
  out += sec('🥤', 'BEVANDE', q(G.bevanda), G.bevanda);
  if(G.servizio.length) out += '<div class="rc-sec bp-card-sec">' + G.servizio.map(renderOrderItemLineWithIcons).join('') + '</div>';
  var go = []; try{ go = bpGoSummary(items) || []; }catch(e){}
  if(go.length) out += '<div class="bp-card-go"><div class="bp-card-go-h">CONTROLLO BORSA</div><div class="bp-card-go-b" dir="ltr" style="direction:ltr;unicode-bidi:isolate">' + go.map(esc).join(' + ') + '</div></div>';
  return out ? '<div class="order-items-box bp-card-grouped">' + out + '</div>' : '';
 }catch(e){ try{ bpWarn(e); }catch(_){} return ''; }
}

function bpOrderListCore(id, list, isOpenTab=false){
 if(id==='allOrders') window.__storList = list; /* b38.40: per il cambio pagamento nello Storico */
 let box=el(id);box.innerHTML='';
 /* v101: ruolo "viewer" (pizzaiolo / kebabbaro): solo ordini del giorno corrente (il giorno cambia alle 05:00) */
 if(window.bpAccFilter) list=window.bpAccFilter(list);
 /* v101 */
 if(document.body.getAttribute('data-role')==='viewer'){
  let __n=new Date(Date.now()-5*3600*1000), __k=__n.getFullYear()+'-'+__n.getMonth()+'-'+__n.getDate();
  let __same=function(v){ if(!v) return false; let t=new Date(new Date(v).getTime()-5*3600*1000); return t.getFullYear()+'-'+t.getMonth()+'-'+t.getDate()===__k; };
  list=list.filter(o=>__same(o.created_at)||__same(o.scheduled_at));
 }
 if(!list.length){box.innerHTML='<div class="panel muted">Nessun ordine da mostrare in questa sezione.</div>';return;}
 list.forEach(o=>{
 let st=normStatus(o.status);
 let stCls=statusClass(st);
 let u = getOrderUrgencyMeta(o);
 let isPicked = selectedRouteOrderIds.includes(o.id);
 let routeStopIndex = selectedRouteOrderIds.indexOf(o.id) + 1;
 let d=document.createElement('div');
 d.className=`panel order ${stCls} ${isOpenTab ? u.cardClass : ''} ${isPicked?'route-picked':''} ${window.bpIsOnlineOrder&&bpIsOnlineOrder(o)?'bp-online':''} ${(function(){try{if(window.bpTableNo&&bpTableNo(o))return 'bp-ty-tav';}catch(e){}var t=String(o.order_type||'').toLowerCase();return /consegna|domicilio/.test(t)?'bp-ty-cons':(/asporto|ritiro/.test(t)?'bp-ty-asp':'');})()}`;
 let when=new Date(o.created_at).toLocaleString('it-IT',{dateStyle:'short',timeStyle:'short'});
 let parsedNotes = splitTimeAndNotes(o.notes);

 let items=itemsByOrder.get(o.id)||[];
 try{ let __bn = window.bpItemNotes && window.bpItemNotes.apply(o, items); if(__bn){ items = __bn.items; parsedNotes = splitTimeAndNotes(__bn.o.notes); } }catch(e){ bpWarn(e); } /* b38.336+: ملاحظة كل صنف تحت صنفه في كارت الأوردر (العرض بس) */
 let itemsHtml=items.length
 ? (bpCardGroupedItems(items) || `<div class="order-items-box">${items.map(i=>renderOrderItemLineWithIcons(i)).join('')}</div>`)
 : `<div class="muted" style="margin:6px 0">Nessun articolo caricato · clicca Ricevuta</div>`;
 let phoneHtml=o.phone?`<a href="tel:${esc(o.phone)}">📞 ${esc(o.phone)}</a>`:'';
 let addrHtml=o.address?`<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(bpNavDest(o).q)}" target="_blank">📍 ${esc(o.address)}</a>`:'';
 let contactLine=[phoneHtml,addrHtml].filter(Boolean).join(' · ');
 let noteHtml=parsedNotes.cleanNotes?`<div class="order-note">📝 ${esc(parsedNotes.cleanNotes)}</div>`:'';

 let statusButtonsHtml=ALL_STATUSES.map(s=>{
 let activeCls=(s===st)?`active-${s.replace(/\s+/g,'-')}`:'';
 let L=bpStLabel(o,s); if(L.hide && s!==st) return '';
 return `<button type="button" class="status-btn ${activeCls}" data-set-status="${s}">${L.ico} ${esc(L.lab)}</button>`;
 }).join('');

 let canAddRoute = Boolean(o.address && String(o.address).trim());
 let routeBtnHtml = canAddRoute
 ? ((typeof window.bpGiriBtn==='function' && window.bpGiriBtn(o.id,isPicked,routeStopIndex)) || `<button type="button" class="route-select-btn ${isPicked?'selected':''}" data-route-toggle>
 ${isPicked ? `🗺️ Tappa #${routeStopIndex} nel Giro ✓` : `🛵 + Includi nel Giro Mappa`}
 </button>`)
 : '';

 d.innerHTML=`
 <div>
 <h3>
 Ordine #${o.id} · ${esc(bpNm(o))}
 ${window.bpDayNoHtml ? window.bpDayNoHtml(o) : ''}
 ${/^\d{1,2}:\d{2}$/.test(String(u.timeLabel||'')) ? '<span class="bp-ora-big" title="Ora consegna / ritiro">🕒 '+esc(u.timeLabel)+'</span>' : ''}
 <span class="pill ${stCls}">${esc(bpStLabel(o,st).lab)}</span>
 ${o.source==='online' ? '<span class="pill" style="background:#6941c6;color:#fff">🌐 Online</span>' : ''}
 ${bpTableNo(o) ? '<span class="pill" style="background:#ce2b37;color:#fff;font-weight:900">🍽️ TAVOLO '+esc(bpTableNo(o))+'</span>' : ''}
 ${formatScheduledBadge(o)}
 <span class="pill ${u.badgeClass}">${esc(u.badgeText)}</span>
 ${bpPaidPillHtml(o)}
 ${parsedNotes.cashInfo ? `<span class="pill resto-pill">💶 ${esc(parsedNotes.cashInfo)}</span>` : ''}
 </h3>
 <p>🕒 Creato: ${when} · ${bpTypeIcon(o.order_type)} <strong>${esc(o.order_type)}</strong> · ${bpPayIcon(o.payment_method)} ${esc(bpPayTx(o))}${o.created_by_email ? ' · 👤 ' + esc(o.created_by_email) : ''}</p>${o.updated_by_email ? '<p>✏️ Ultima modifica: <strong>' + esc(o.updated_by_email) + '</strong>' + (o.updated_at ? ' · ' + new Date(o.updated_at).toLocaleTimeString('it-IT', {hour: '2-digit', minute: '2-digit'}) : '') + '</p>' : ''}
 ${contactLine?`<p>${contactLine}</p>`:''}
 ${window.bpPreFo ? bpPreFo.ticket(items, true) : ''}${itemsHtml}${window.bpPB ? bpPB.ticket(items, true) : ''}
 ${bpCardResto(o, parsedNotes)}
 ${noteHtml}
 ${o.online_pending ? `<div class="notice" style="background:#f4ebff;border:2px solid #6941c6;color:#53389e;font-weight:800;display:flex;gap:8px;align-items:center;flex-wrap:wrap">🌐 Ordine online da confermare <button type="button" class="green btn-sm" data-oacc>✅ Accetta</button> <button type="button" class="secondary btn-sm" data-orej>❌ Rifiuta</button></div>` : ''}
 <div class="status-bar">${statusButtonsHtml}</div>
 </div>
 <div class="order-right">
 <strong>${euro(o.total)}</strong>
 ${(st !== 'Annullato' && !(window.bpIsDue && bpIsDue(o))) ? (function(){ var pos = bpPayKind(o.payment_method) === 'card', pd = parsedNotes.paid; return `<button type="button" class="bp-paid-btn btn-sm ${pd ? 'bp-is-paid' : 'bp-unpaid'}" data-paga title="${pd ? 'PAGATO (tocca per annullare)' : 'NON pagato (tocca per segnare pagato)'}">${pd ? '✅' : '💰'}</button><button type="button" class="bp-pos-btn btn-sm ${pos && !pd ? 'bp-pos-on' : ''} ${pd ? 'bp-pos-hide' : ''}" data-paga-pos title="${pos ? 'Paga col POS (tocca per tornare ai contanti)' : 'Segna: paga col POS (porta il POS)'}">💳</button>`; })() : ''}
 ${routeBtnHtml}
 <div style="display:flex;gap:5px">
 <button type="button" class="orange btn-sm" style="flex:1" data-modifica title="Modifica questo ordine (aggiungi/togli pizze o cambia orario)">✏️ Modifica</button>
 <button type="button" class="purple btn-sm" style="flex:1" data-riordina title="Crea un nuovo ordine identico">🔄 Copia</button>
 </div>
 <button type="button" class="blue btn-sm" data-dettagli>🧾 Comanda / Stampa</button>
 ${o.order_type && o.phone ? `<button type="button" class="green btn-sm" data-track title="Invia al cliente il link per seguire l'ordine">🔗 Link tracking</button>` : ''}
 </div>`;

 let rBtn = d.querySelector('[data-route-toggle]');
 if(rBtn) rBtn.onclick = ()=>toggleOrderInRoute(o.id);

 d.querySelector('[data-modifica]').onclick = ()=>startEditOrder(o);
 d.querySelector('[data-riordina]').onclick = ()=>repeatOrderIntoCart(o, items, true);
 d.querySelectorAll('[data-cashpick]').forEach(function(b){ b.onclick = function(ev){ ev.preventDefault(); ev.stopPropagation(); bpSaveCardCash(o, Number(b.getAttribute('data-cashpick')), b.parentNode); }; });
 let __pdb = d.querySelector('[data-paga]'); if(__pdb) __pdb.onclick = ()=>bpTogglePaid(o, __pdb);
 let __pos = d.querySelector('[data-paga-pos]'); if(__pos) __pos.onclick = ()=>bpTogglePaid(o, __pos, 'card');

 d.querySelectorAll('[data-set-status]').forEach(btn=>{
 btn.onclick=async()=>{
 let targetStatus=btn.getAttribute('data-set-status');
 if(targetStatus===st)return;
 d.querySelectorAll('[data-set-status]').forEach(b=>b.disabled=true);
 await updateOrderStatus(o.id,targetStatus);
 };
 });

 d.querySelector('[data-dettagli]').onclick=()=>showDetails(o);
 let __oa=d.querySelector('[data-oacc]'); if(__oa) __oa.onclick=async()=>{ __oa.disabled=true; let u={online_pending:false}; if(/PAGA CON CARTA/.test(String(o.notes||''))&&bpPayKind(o.payment_method)==='cash') u.payment_method='Carta'; /* b38.507: scelto dal cliente in order.html */ let r=await sb.from('orders').update(u).eq('id',o.id); if(r.error){alert('Errore: '+r.error.message);__oa.disabled=false;return;} await loadOrders(); };
 let __or=d.querySelector('[data-orej]'); if(__or) __or.onclick=async()=>{ if(!confirm('Rifiutare l\'ordine online #'+o.id+'?'))return; let r=await sb.from('orders').update({online_pending:false,status:'Annullato'}).eq('id',o.id); if(r.error){alert('Errore: '+r.error.message);return;} await loadOrders(); };
 let __tb=d.querySelector('[data-track]'); if(__tb) __tb.onclick=()=>sendTrackingLink(o);
 box.appendChild(d);
 });
}

/* b17: punto d'ingresso unico di renderOrderList (ex 3 wrapper: tab nascosto, skip allOrders, hook dopo il rendering) */
window.__bpOrdersDirty = window.__bpOrdersDirty || false;
window.bpOrderListAfter = window.bpOrderListAfter || [];
function bpOrdersTabHidden(){ var t=document.getElementById('ordersTab'); return !!(t&&t.classList.contains('hidden')); }
/* b18: chiavi e impronte delle card (ex bpMorph; nomi con prefisso per non toccare keyOf dei clienti) */
function bpOrderKey(n){ if(!n||n.nodeType!==1) return null; var h=n.querySelector('h3'); var m=h&&/#(\d+)/.exec(h.textContent); return m?m[1]:null; }
function bpOrderSig(n,k,byId){ var raw=n.outerHTML; if(k&&byId[k]){ try{ raw+='|'+JSON.stringify(byId[k])+'|'+JSON.stringify((typeof itemsByOrder!=='undefined'&&itemsByOrder.get(byId[k].id))||[]); }catch(e){} } return raw; }

/* corpo di renderOrderList: punto d'ingresso unico (tab nascosto, skip allOrders, hook dopo il rendering) */
function bpRenderOrderListBody(id, list, isOpenTab){
  if((id==='allOrders'||id==='openOrders') && bpOrdersTabHidden()){ window.__bpOrdersDirty=true; return; }
  if(id!=='allOrders') bpOrderListCore(id, list, isOpenTab);
  var hooks=window.bpOrderListAfter;
  for(var i=0;i<hooks.length;i++){ try{ hooks[i](id, list, isOpenTab); }catch(e){ bpWarn(e); } }
}

/* b18: renderOrderList: istantanea -> corpo -> riconciliazione delle card (ex bpMorph) */
function renderOrderList(id, list, isOpenTab=false){
  var box=document.getElementById(id);
  if(!box) return bpRenderOrderListBody(id, list, isOpenTab);
  var oldKeyed={},oldRaw={};
  Array.prototype.forEach.call(box.children,function(n){ if(n.__sig){ var k=bpOrderKey(n); if(k) oldKeyed[k]=n; else (oldRaw[n.__sig]=oldRaw[n.__sig]||[]).push(n); } });
  var byId={}; (list||[]).forEach(function(o){ byId[o.id]=o; });
  bpRenderOrderListBody(id, list, isOpenTab);
  Array.prototype.slice.call(box.children).forEach(function(n){
   var k=bpOrderKey(n), sig=bpOrderSig(n,k,byId), old=null;
   if(k){ old=oldKeyed[k]; if(old && old.__sig===sig){ box.replaceChild(old,n); return; } if(old){ try{ var hh=old.__h||old.offsetHeight; if(hh>40){ n.style.minHeight=hh+'px'; n.__h=hh; setTimeout(function(){ n.style.minHeight=''; },4000); } }catch(e){} } }
   else { var a=oldRaw[sig]; if(a && a.length){ old=a.shift(); box.replaceChild(old,n); return; } }
   n.__sig=sig;
  });
}

