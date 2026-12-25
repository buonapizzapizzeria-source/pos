
/* ===== Ordine vocale: cliente omonimo / pronuncia simile (Giuliati ≈ Biliati) → scegli dalla rubrica ===== */
(function(){
  function norm(s){ return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z\s]/g,' ').replace(/\s+/g,' ').trim(); }
  var CLS={b:'B',p:'B',v:'B',f:'B',g:'B',j:'B',c:'K',k:'K',q:'K',x:'K',d:'D',t:'D',m:'M',n:'M',s:'S',z:'S',l:'L',r:'R'};
  function skel(s){ return norm(s).replace(/[^a-z]/g,'').replace(/gli/g,'l').replace(/gn/g,'n').replace(/sc(?=[ei])/g,'s').replace(/ch|gh/g,'k').split('').map(function(c){return CLS[c]||'';}).join('').replace(/(.)\1+/g,'$1'); }
  function lev(a,b){ var m=a.length,n=b.length; if(!m)return n; if(!n)return m; var d=[],i,j; for(i=0;i<=m;i++){d[i]=[i];} for(j=1;j<=n;j++)d[0][j]=j;
    for(i=1;i<=m;i++)for(j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1)); return d[m][n]; }
  function score(spoken,cand){
    var a=norm(spoken), c=norm(cand); if(!a||!c) return 0; if(a===c) return 100;
    var best=0, at=a.split(' '), ct=c.split(' ').concat([c]);
    at=at.concat([a]);
    at.forEach(function(x){ if(x.length<3) return; ct.forEach(function(y){ if(y.length<3) return;
      if(x===y){ best=Math.max(best,90); return; }
      var sx=skel(x), sy=skel(y);
      if(sx.length>=3 && sx===sy) best=Math.max(best,80);
      var L=lev(x,y); if(L<=2 && Math.min(x.length,y.length)>=5) best=Math.max(best,72);
      else if(L<=1) best=Math.max(best,70);
      if(sx.length>=4 && sy.length>=4 && lev(sx,sy)<=1) best=Math.max(best,55);
    }); });
    return best;
  }
  function esc2(s){ try{ return esc(s); }catch(e){ return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); } }
  var lastKey='', root=null;
  function close(){ if(root) root.style.display='none'; }
  /* b38.529: «Gian C (Deliveroo)» كان بيتطابق مع «Andrea M (Deliveroo)» بسبب كلمة Deliveroo نفسها، فالاسم والرقم بيتبدّلوا */
  function isApp(s){ return /\b(deliveroo|glovo|just\s*eat)\b/i.test(s||''); }
  function candidates(name){
    var addr=norm((document.getElementById('address')||{}).value);
    var out=[]; try{ (customerDirectory||[]).forEach(function(c){ if(!c||!c.name||isApp(c.name)) return; var sc=score(name,c.name); if(sc>=55){ if(addr&&c.address&&norm(c.address).indexOf(addr.split(' ').slice(0,3).join(' '))>=0) sc+=15; out.push({p:c,sc:sc}); } }); }catch(e){}
    out.sort(function(a,b){ return b.sc-a.sc || (b.p.ordersCount||0)-(a.p.ordersCount||0); });
    return out.slice(0,8);
  }
  function show(name,list){
    if(!root){ root=document.createElement('div'); root.id='bpCustPick';
      root.innerHTML='<div class="cp-bd"></div><div class="cp-sh"></div>'; document.body.appendChild(root);
      var st=document.createElement('style'); st.textContent='#bpCustPick{position:fixed;inset:0;z-index:2147483200;display:flex;align-items:flex-end;justify-content:center}#bpCustPick .cp-bd{position:absolute;inset:0;background:rgba(20,10,3,.55)}#bpCustPick .cp-sh{position:relative;width:min(100%,520px);max-height:80vh;overflow:auto;background:#fffaf3;border-radius:22px 22px 0 0;padding:14px;box-shadow:0 -10px 36px rgba(0,0,0,.4)}@media(min-width:700px){#bpCustPick{align-items:center}#bpCustPick .cp-sh{border-radius:22px}}#bpCustPick h3{margin:0 0 4px;font-size:18px;font-weight:900}#bpCustPick small.s{display:block;opacity:.7;font-weight:700;margin-bottom:8px}#bpCustPick button{display:block;width:100%;text-align:start;border:2px solid #e2cdb4;background:#fff;border-radius:14px;padding:9px 12px;margin-bottom:7px;font-size:15px;color:#1d1209}#bpCustPick button b{font-size:16px}#bpCustPick button span{display:block;font-size:13px;font-weight:700;opacity:.8;margin-top:2px}#bpCustPick button.new{background:#f3e6d3;border-style:dashed}#bpCustPick button.x{background:transparent;border:0;text-align:center;opacity:.7}'; document.head.appendChild(st);
      root.addEventListener('click',function(e){
        if(e.target.closest('[data-x]')){ resolved[root._key]=null; close(); return; }
        if(e.target.classList.contains('cp-bd')){ close(); return; }
        var b=e.target.closest('[data-i]'); if(!b) return;
        var p=root._list[Number(b.getAttribute('data-i'))]; resolved[root._key]=p; close();
        try{ applyCustomerSuggestion(p); }catch(err){ console.warn(err); }
      });
    }
    root._list=list.map(function(x){return x.p;});
    var h='<h3>👤 Quale cliente? · أنهي زبون؟</h3><small class="s">Ho sentito «'+esc2(name)+'» · سمعت «'+esc2(name)+'»</small>';
    list.forEach(function(x,i){ var c=x.p, last=''; try{ var lo=findLastOrderForCustomer(c.name,c.phone,c.address); if(lo&&lo.items) last=' · 🍕 '+lo.items.slice(0,2).map(function(it){return it.quantity+'× '+splitProductAndMods(it.product_name).baseName;}).join(', '); }catch(e){}
      h+='<button type="button" data-i="'+i+'"><b>'+esc2(c.name)+'</b>'+(c.ordersCount?' <small>('+c.ordersCount+')</small>':'')+'<span>'+(c.address?'📍 '+esc2(c.address):'')+(c.phone?'  📞 '+esc2(c.phone):'')+esc2(last)+'</span></button>'; });
    h+='<button type="button" class="new" data-x="1">➕ Cliente nuovo · «'+esc2(name)+'» (زبون جديد)</button>';
    root.querySelector('.cp-sh').innerHTML=h; root.style.display='flex';
  }
  var resolved={};
  var STOPA={via:1,viale:1,piazza:1,corso:1,vicolo:1,strada:1,cascina:1,frazione:1,numero:1,lodi:1,vecchio:1,lodivecchio:1,monsignor:1,monsignore:1};
  function toks(a){ return String(a||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\s]/g,' ').split(/\s+/).filter(Boolean); }
  /* «via Perosi 15» (detto a voce) ≈ «Via Perosi Monsignor L, 15, CAP Città PR» (rubrica) */
  function addrMatch(sp,cand){
    var s=toks(sp), c=toks(cand); if(!s.length||!c.length) return false;
    var words=s.filter(function(w){return /^[a-z]{3,}$/.test(w)&&!STOPA[w];});
    var nums=s.filter(function(w){return /^\d{1,3}[a-z]?$/.test(w);});
    if(!words.length) return false;
    var ok=words.some(function(w){ return c.some(function(x){
      if(!/^[a-z]{3,}$/.test(x)||STOPA[x]) return false; if(x===w) return true;
      if(Math.min(w.length,x.length)>=5&&lev(w,x)<=2) return true;
      var k1=skel(w),k2=skel(x); return k1.length>=3&&k1===k2; }); });
    if(!ok) return false;
    return nums.length? nums.some(function(n){return c.indexOf(n)>=0;}) : true;
  }
  function dominant(arr){
    var a=arr.slice().sort(function(x,y){ return (y.p.phone?1:0)-(x.p.phone?1:0) || String(y.p.address||'').length-String(x.p.address||'').length || (y.p.ordersCount||0)-(x.p.ordersCount||0); });
    var top=a[0]; if(!top) return null;
    var same=a.every(function(x){ return norm(x.p.name)===norm(top.p.name) && (!x.p.phone||!top.p.phone||normalizePhoneKey(x.p.phone)===normalizePhoneKey(top.p.phone)); });
    return same?top.p:null;
  }
  function useProfile(p){
    try{ applyCustomerSuggestion(p); }catch(e){ console.warn(e); return; }
    try{ bpFlash('✅ '+p.name+(p.address?' · '+p.address:'')); }catch(e){}
  }
  function check(){
    try{
      var nm=((document.getElementById('customer')||{}).value||'').trim();
      if(!nm||isApp(nm)){ lastKey=''; return; }
      if(root&&root.style.display==='flex') return;
      var addr=((document.getElementById('address')||{}).value||'').trim();
      var key=norm(nm)+'|'+toks(addr).join(' ');
      if(Object.prototype.hasOwnProperty.call(resolved,key)){ var r=resolved[key]; if(r) useProfile(r); return; }
      if(key===lastKey) return;
      lastKey=key;
      var list=candidates(nm); if(!list.length) return;
      var ph=normalizePhoneKey((document.getElementById('phone')||{}).value);
      if(ph.length>=6 && list.some(function(x){return normalizePhoneKey(x.p.phone)===ph;})) return; /* telefono già preciso */
      list.forEach(function(x){ x.a=!!(addr&&x.p.address&&addrMatch(addr,x.p.address)); });
      var strong=list.filter(function(x){ return x.sc>=90 || (x.sc>=70&&x.a); });
      var am=strong.filter(function(x){return x.a;});
      var pick=null;
      if(am.length) pick=dominant(am);                    /* nome + via combaciano → completa da solo */
      else if(!addr && strong.length) pick=dominant(strong); /* solo il nome, un solo cliente → completa da solo */
      if(pick){ resolved[key]=pick; useProfile(pick); return; }
      if(root) root._key=key; show(nm,list); if(root) root._key=key;
    }catch(e){ console.warn(e); }
  }
  function wrap(name){ var f=window[name]; if(typeof f!=='function'||f.__bpvc) return; var w=async function(){ var r=await f.apply(this,arguments); setTimeout(check,60); return r; }; w.__bpvc=1; window[name]=w; }
  var t=setInterval(function(){ if(typeof runFullOrderExtraction==='function'&&typeof customerDirectory!=='undefined'){ clearInterval(t); if(typeof bpAddExtractLayer==='function') bpAddExtractLayer(70, async function(useAi, next){ var r=await next(useAi); setTimeout(check,60); return r; }); else console.error('[bp] bpAddExtractLayer mancante: controllo cliente non attivo'); wrap('gemCommitOrder'); } },500);
  document.addEventListener('input',function(e){ if(e.target&&e.target.id==='customer'&&!e.target.value.trim()) lastKey=''; });
})();
