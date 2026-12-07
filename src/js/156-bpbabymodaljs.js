
/* ===== b38.61 · «Baby» anche nella finestra Personalizza: terzo formato accanto a Normale/Maxi, stesso prezzo e ingredienti del Normale, modificabili (Senza / Extra). Aggiunge una riga separata size="Baby" (come il pulsante 👶 della scheda, bpSsAddItem). Solo livello nuovo sopra ssOpen/ssClose/ssCtx/ssDrawCust ===== */
(function(){
 'use strict';
 try{
  function isPz(c){ return !!(c && c.prod && /pizz/i.test(String(c.prod.category || c.prod.name || ''))); }
  var _open = ssOpen;
  ssOpen = function(){ ss.baby = false; return _open.apply(this, arguments); };
  var _close = ssClose;
  ssClose = function(){ ss.baby = false; return _close.apply(this, arguments); };
  var _ctx = ssCtx;
  ssCtx = function(){
   var c = _ctx.apply(this, arguments);
   if(!c || ss.mode === 'cart' || !isPz(c)) return c;
   var set0 = c.setSize, ok0 = c.ok;
   c.setSize = function(){ ss.baby = false; return set0.apply(this, arguments); }; /* scegliere Normale/Maxi spegne Baby */
   c.ok = function(){
    var on = !!ss.baby, before = {}, r;
    if(on) cart.forEach(function(v, k){ before[k] = v.qty; });
    try{ r = ok0.apply(this, arguments); }finally{ ss.baby = false; }
    if(!on) return r;
    try{
     var jobs = [];
     cart.forEach(function(v, k){ var d = v.qty - (before[k] || 0); if(d > 0 && !/baby/i.test(String(v.size || ''))) jobs.push([k, d]); });
     jobs.forEach(function(j){
      var it0 = cart.get(j[0]); if(!it0) return;
      var moved = Math.min(j[1], it0.qty), bk = j[0] + '~baby', ex = cart.get(bk);
      if(ex) ex.qty += moved; else { var cl = JSON.parse(JSON.stringify(it0)); cl.qty = moved; cl.size = 'Baby'; cl.itemNote = ''; cart.set(bk, cl); }
      if(moved >= it0.qty) cart.delete(j[0]); else it0.qty -= moved;
     });
     renderCart();
    }catch(e){ try{ console.warn('[bp] baby modal', e); }catch(_){} }
    return r;
   };
   return c;
  };
  /* voce: «baby» / «بيبي» nella finestra Personalizza = formato Baby (il resto della frase: Senza / Extra come prima) */
  var _cv = ssCustVoice, BABY_RX = /(?:^|[^a-zà-ù])(?:baby|bebe|bebè)(?![a-zà-ù])|بيبي|بيبى|بيبيه|بيبه|بابي/gi;
  ssCustVoice = function(t){
   try{
    var c = ssCtx(), s0 = String(t == null ? '' : t);
    if(c && ss.mode !== 'cart' && isPz(c) && BABY_RX.test(s0)){
     BABY_RX.lastIndex = 0;
     var rest = s0.replace(BABY_RX, ' ').replace(/\s{2,}/g, ' ').trim();
     if(rest) _cv.call(this, rest);
     var cc = ssCtx(); if(cc){ cc.setSize('Normale'); ss.baby = true; ss.menu = false; try{ cc.sync(); }catch(x){} }
     ssRedrawTop();
     return;
    }
    BABY_RX.lastIndex = 0;
   }catch(e){ try{ console.warn('[bp] baby voce', e); }catch(_){} }
   return _cv.apply(this, arguments);
  };
  var _dc = ssDrawCust;
  ssDrawCust = function(b, i){
   _dc.apply(this, arguments);
   try{
    var c = ssCtx(); if(!c || ss.mode === 'cart' || !isPz(c)) return;
    var norm = null; c.sizes.forEach(function(s){ if(s[0] === 'Normale') norm = s; });
    if(!norm) return;
    var row = b.querySelector('.ss-fmtrow'), q = b.querySelector('.ss-fmtrow .ss-qty'); if(!row || !q) return;
    var on = !!ss.baby, bt = document.createElement('button');
    bt.type = 'button'; bt.className = 'ss-ch sz baby61' + (on ? ' on' : '');
    bt.innerHTML = '👶 Baby <small>' + euro(norm[1]) + '</small>';
    bt.onclick = function(ev){
     ev.stopPropagation();
     var cc = ssCtx(); if(!cc) return;
     if(!ss.baby){ cc.setSize('Normale'); ss.baby = true; ss.menu = false; } /* Menu vale solo per Normale */
     else ss.baby = false;
     try{ if(navigator.vibrate) navigator.vibrate(12); }catch(x){}
     try{ cc.sync(); }catch(x){}
     ssRedrawTop();
    };
    row.insertBefore(bt, q);
    if(on){
     var nb = row.querySelector('[data-sz="Normale"]'); if(nb) nb.classList.remove('on');
     var mn = b.querySelector('.menu78'); if(mn) mn.remove();
    }
   }catch(e){ try{ console.warn('[bp-baby61]', e); }catch(_){} }
  };
 }catch(e){ try{ console.error('[bp] bpBabyModalJs', e); }catch(_){} }
})();
