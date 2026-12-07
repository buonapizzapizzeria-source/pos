
try{(function(){
  var WEL_NOTE='Regalo benvenuto', WEL_NAME='Coca Cola';
  var st={k:'',ok:false,min:10,t:0}, tm=null;
  function ph(){ var e=el('phone'); return e?String(e.value||''):''; }
  function ty(){ var e=el('type'); return e?String(e.value||''):''; }
  function inCart(){ var n=0; cart.forEach(function(v){ if(String(v.itemNote||'').indexOf(WEL_NOTE)>=0) n+=Number(v.qty||1); }); return n; }
  function total(){ var t=0; cart.forEach(function(v){ if(/^\s*Regalo/i.test(String(v.itemNote||''))) return; t+=Number(v.price||0)*Number(v.qty||1); }); return t; }
  function eur(n){ return (Math.round(n*100)/100).toFixed(2).replace('.',',')+' \u20AC'; }
  function coke(){
    var list=allMenu||[], want=WEL_NAME.toLowerCase();
    return list.find(function(m){ return String(m.name||'').trim().toLowerCase()===want; })
        || list.find(function(m){ var n=String(m.name||''); return /^coca[\s-]*cola/i.test(n) && !/zero|1[.,]?5|litro|\bl\b/i.test(n); })
        || null;
  }
  function box(){
    var c=el('cart'); if(!c) return null;
    var w=el('bpWelcomeGift');
    if(!w){ w=document.createElement('div'); w.id='bpWelcomeGift'; w.style.cssText='margin:6px 0'; c.parentNode.insertBefore(w,c); }
    return w;
  }
  function paint(){
    var w=box(); if(!w) return;
    var h='', box_='background:#fff7e6;border:2px solid #f0b429;border-radius:12px;padding:8px 10px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;font-weight:700';
    if(inCart()){
      h='<div style="'+box_+'">\uD83C\uDF81 Regalo di benvenuto nel carrello \u2713</div>';
    } else if(st.ok && !/consegna/i.test(ty())){
      var t=total();
      if(t>=st.min) h='<div style="'+box_+'"><span>\uD83C\uDF81 Regalo di benvenuto disponibile (prima volta)</span><button type="button" class="green btn-sm" data-welgift>\uD83C\uDF81 Aggiungi '+WEL_NAME+'</button></div>';
      else h='<div style="'+box_+'">\uD83C\uDF81 Regalo di benvenuto: mancano '+eur(st.min-t)+' per la '+WEL_NAME+'</div>';
    }
    w.innerHTML=h;
  }
  async function refresh(){
    var k=normalizePhoneKey(ph());
    if(k.length<8 || /consegna/i.test(ty())){ st={k:k,ok:false,min:10,t:Date.now()}; paint(); return; }
    if(st.k===k && Date.now()-st.t<60000){ paint(); return; }
    try{
      var r=await sb.rpc('wallet_welcome_status',{p_phone:ph()});
      if(r && !r.error && r.data) st={k:k,ok:!!r.data.eligible,min:Number(r.data.min)||10,t:Date.now()};
      else { st={k:k,ok:false,min:10,t:Date.now()}; if(r&&r.error) console.warn('[welcome]',r.error.message||r.error); }
    }catch(e){ st={k:k,ok:false,min:10,t:Date.now()}; console.warn('[welcome]',e); }
    paint();
  }
  function sched(ms){ clearTimeout(tm); tm=setTimeout(refresh,ms||300); }
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('[data-welgift]'); if(!b) return;
    e.preventDefault();
    if(inCart()) return;
    var m=coke(); if(!m){ alert('Coca Cola non trovata nel menu: controlla il nome del prodotto.'); return; }
    cart.set('welcome-'+m.id+'-'+Date.now(),{menu_id:m.id,name:m.name,category:m.category||'',baseDesc:m.description||'',size:'Normale',basePrice:0,extraPrice:0,price:0,qty:1,removedIngs:[],addedIngs:[],itemNote:WEL_NOTE});
    renderCart();
  });
  document.addEventListener('input',function(e){ if(e.target&&e.target.id==='phone') sched(700); });
  document.addEventListener('change',function(e){ if(e.target&&e.target.id==='type') sched(100); });
  bpCartAfter(function(){  if(!cart.size) st.t=0; sched(300); });
  setTimeout(refresh,1500);
})();}catch(e){ console.warn('[welcome] non attivo',e); }
