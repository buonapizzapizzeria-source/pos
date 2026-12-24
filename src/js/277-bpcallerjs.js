
try{(function(){
 if(window.__bpCallerId) return; window.__bpCallerId=true;
 var TABLE='incoming_calls', queue=[], seen={}, cur=null, mode='main', pend=null, started=false, bar=null, mini=false, dot=null, RECENT={};
 function $(i){return document.getElementById(i)}
 function allowed(){return window.BP_ROLE==='manager'||window.BP_ROLE==='cashier'}
 function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function key(p){try{return normalizePhoneKey(p)}catch(e){return String(p||'').replace(/\D+/g,'')}}
 function matches(k){var o=[];try{customerDirectory.forEach(function(c){if(k.length>=6&&key(c.phone)===k)o.push(c)})}catch(e){}return o}
 function busy(k){try{if(cart&&cart.size>0)return true}catch(e){} var p=$('phone');return !!(p&&p.value.trim()&&key(p.value)!==k)}
 function beep(){try{var a=new(window.AudioContext||window.webkitAudioContext)(),o=a.createOscillator(),g=a.createGain();o.connect(g);g.connect(a.destination);o.frequency.value=880;g.gain.value=.08;o.start();setTimeout(function(){o.stop();a.close()},200)}catch(e){}try{navigator.vibrate&&navigator.vibrate([120,60,120])}catch(e){}}
 function getBar(){if(bar)return bar;bar=document.createElement('div');bar.id='bpCallBar';bar.hidden=true;document.body.appendChild(bar);bar.addEventListener('click',onClick);return bar}
 function getDot(){if(dot)return dot;dot=document.createElement('button');dot.id='bpCallDot';dot.type='button';dot.hidden=true;dot.title='Chiamata in corso · مكالمة';document.body.appendChild(dot);dot.addEventListener('click',function(){mini=false;render()});return dot}
 function render(){
  var b=getBar(), d=getDot(); if(!cur||!allowed()){b.hidden=true;d.hidden=true;mini=false;return}
  if(mini){b.hidden=true;d.hidden=false;d.innerHTML='📞'+(queue.length?'<i>+'+queue.length+'</i>':'');return}
  d.hidden=true; b.hidden=false;
  var k=key(cur.phone), m=matches(k), h='<div class="bpc-top"><span>📞 '+esc(cur.phone)+'</span>'+(queue.length?'<span class="bpc-q">+'+queue.length+'</span>':'')+'<button type="button" class="bpc-min" data-a="min">▾ Riduci · تصغير</button></div>';
  if(mode==='new'){
   h+='<div class="bpc-nm">Cliente nuovo</div><div class="bpc-row"><span class="bpc-f"><input id="bpcName" placeholder="Nome / citofono"></span><span class="bpc-f"><input id="bpcAddr" placeholder="Indirizzo (facoltativo)"></span></div>'
    +'<div class="bpc-row"><button data-a="save">💾 Salva e compila</button><button class="bpc-alt" data-a="skip">✖ Annulla</button></div>';
  }else if(mode==='replace'){
   h+='<div class="bpc-nm">C\'è un ordine in corso</div><div class="bpc-sub">Sostituire i dati con '+esc(pend.name||pend.phone)+'?</div>'
    +'<div class="bpc-row"><button data-a="force">✅ Sostituisci</button><button class="bpc-alt" data-a="back">↩ Indietro</button></div>';
  }else if(m.length){
   h+='<div class="bpc-row">';
   m.slice(0,3).forEach(function(c,i){h+='<button data-a="fill" data-i="'+i+'">✅ '+esc(c.name||'Cliente')+(c.address?' · '+esc(c.address):'')+'</button>'});
   h+='</div><div class="bpc-row"><button class="bpc-alt" data-a="skip">✖ Ignora</button></div>';
  }else{
   h+='<div class="bpc-nm">Numero sconosciuto</div><div class="bpc-row"><button class="bpc-new" data-a="new">➕ Cliente nuovo</button><button class="bpc-alt" data-a="skip">✖ Ignora</button></div>';
  }
  b.innerHTML=h; if(mode==='new'){try{if(typeof attachMic==='function'){attachMic('bpcName','name');attachMic('bpcAddr','text')}}catch(e){console.warn('[caller-mic]',e)} try{addrSug()}catch(e){console.warn('[caller-addr]',e)} var n=$('bpcName');if(n)n.focus()}
 }

 /* v-addr: suggerimenti via per l'indirizzo (come nella scheda Cliente): digiti/detti "man" -> Via Manzoni, tocchi e aggiungi il civico */
 function addrSug(){
  var a=$('bpcAddr'), n=$('bpcName'); if(!a||a.getAttribute('data-sug'))return; a.setAttribute('data-sug','1');
  var box=document.createElement('div'); box.className='bpc-sug'; box.hidden=true; a.parentNode.appendChild(box);
  var items=[];
  function hide(){box.hidden=true;box.innerHTML=''}
  function show(){
   var B=window.__bpc, v=(a.value||'').trim(); if(!B||!v||!B.suggestStreets||!B.splitAddr){return hide()}
   var sp=B.splitAddr(v), civ=sp[1]||'', sts=[]; try{sts=B.suggestStreets(sp[0])||[]}catch(e){}
   items=sts.map(function(x){return x.b+(civ?(civ.charAt(0)===','?'':' ')+civ:' ')});
   if(!items.length)return hide();
   box.innerHTML=sts.map(function(x,i){return '<div data-i=\"'+i+'\"><span>🛣️ '+esc(x.b)+'</span><small>📍 Usa Via</small></div>'}).join('');
   box.hidden=false;
  }
  box.addEventListener('pointerdown',function(e){
   var d=e.target.closest('div[data-i]'); if(!d)return; e.preventDefault();
   a.value=items[+d.getAttribute('data-i')]; hide(); a.focus();
   try{a.setSelectionRange(a.value.length,a.value.length)}catch(er){}
  });
  a.addEventListener('input',show); a.addEventListener('focus',show);
  a.addEventListener('blur',function(){setTimeout(hide,200)});
  /* quando il testo arriva dal microfono (evento input sintetico) lo show() parte già; a fine dettatura sistema maiuscole/abbreviazioni */
  a.addEventListener('change',function(){try{if(window.__bpc&&window.__bpc.tidyAddr)a.value=window.__bpc.tidyAddr(a.value)}catch(e){}});
  if(n)n.addEventListener('change',function(){try{if(window.__bpc&&window.__bpc.tidyName)n.value=window.__bpc.tidyName(n.value)}catch(e){}});
 }
 function next(){cur=queue.shift()||null;mode='main';pend=null;mini=false;render()}
 function doFill(c){try{switchTab('new')}catch(e){} try{applyCustomerSuggestion({name:c.name||'',phone:c.phone||'',address:c.address||''})}catch(e){console.error(e)} next()}
 function onClick(e){
  var t=e.target.closest('button[data-a]'); if(!t||!cur)return; var a=t.getAttribute('data-a'), k=key(cur.phone);
  if(a==='min'){mini=true;return render()}
  if(a==='skip')return next();
  if(a==='back'){mode='main';pend=null;return render()}
  if(a==='fill'){var c=matches(k)[+t.getAttribute('data-i')]; if(!c)return; if(busy(k)){pend=c;mode='replace';return render()} return doFill(c)}
  if(a==='force')return doFill(pend);
  if(a==='new'){mode='new';return render()}
  if(a==='save'){
   var nm=($('bpcName').value||'').trim(), ad=($('bpcAddr').value||'').trim(); if(!nm){$('bpcName').focus();return}
   try{if(window.__bpc){nm=window.__bpc.tidyName(nm);ad=window.__bpc.tidyAddr(ad)}}catch(er){}
   try{upsertCustomerProfile(nm,k,ad,false);saveCustomerDirectoryToStorage()}catch(er){console.error(er)}
   if(window.bpCust&&window.bpCust.ready){window.bpCust.softSave(k,nm,ad)}else try{sb.from('customers').upsert({name:nm,phone:k,address:ad},{onConflict:'phone'}).then(function(){})}catch(er){}
   var pf={name:nm,phone:k,address:ad}; if(busy(k)){pend=pf;mode='replace';return render()} return doFill(pf);
  }
 }
 function push(r){
  if(r&&r.status&&r.status!=='ringing'){
   /* b38.324: telefono senza macro «ringing»: una risposta fresca (<75 s, senza durata, senza squillo recente) mostra comunque la barra */
   if(r.status!=='answered'||r.duration_sec!=null)return;
   var ak=key(r.phone), ag=Date.now()-new Date(r.called_at||0).getTime();
   if(!ak||!(ag>=0&&ag<75000)||(RECENT[ak]&&Date.now()-RECENT[ak]<180000))return;
  }
  if(!allowed()||!r||!r.id||seen[r.id])return; seen[r.id]=1; var k=key(r.phone); if(!k)return; RECENT[k]=Date.now();
  if(cur&&key(cur.phone)===k)return; for(var i=0;i<queue.length;i++)if(key(queue[i].phone)===k)return;
  var lv=window.bpAv?bpAv.m('ring'):localStorage.getItem('bp_ct_sound')==='0'?1:2;if(!lv)return;if(lv>1)beep(); try{if(lv>1&&localStorage.getItem('bp_ct_vib')!=='0'&&navigator.vibrate)navigator.vibrate([200,100,200])}catch(e){} if(!cur){cur=r;mode='main';render()}else{queue.push(r);render()}
 }
 function poll(){if(!allowed())return;try{sb.from(TABLE).select('*').gte('called_at',new Date(Date.now()-90000).toISOString()).order('id').then(function(r){(r&&r.data||[]).forEach(push)})}catch(e){}}
 function start(){
  if(started||!allowed())return; if(typeof sb==='undefined'||!sb)return; started=true;
  try{sb.channel('bp-calls').on('postgres_changes',{event:'INSERT',schema:'public',table:TABLE},function(p){push(p.new)}).subscribe()}catch(e){console.error(e)}
  setInterval(poll,15000); poll();
 }
 bpOnShowApp(start, 1200);
 var tries=0,iv=setInterval(function(){start();if(started||++tries>20)clearInterval(iv)},3000);
 window.bpCallerOpen=function(ph){if(!allowed()||!ph)return;cur={id:'o'+Date.now(),phone:ph};mode='main';pend=null;render()};
 window.bpCallerTest=function(ph){push({id:'t'+Date.now(),phone:ph||'0212345678'})};
})()}catch(e){console.error('[caller-id]',e)}
