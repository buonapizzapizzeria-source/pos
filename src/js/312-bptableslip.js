
/* Foglio piccolo per il cliente di sala SENZA nome: numero ordine + QR di tracciamento.
   Impostazioni (⚙️ Automazioni → 🧾 Foglio cliente Tavolo) salvate su questo dispositivo. */
(function(){
 var LS='bp_slip_cfg', DEF={on:true, promo:false, promoText:'🎁 Presto offerte per chi si iscrive: resta con noi!'};
 function cfg(){ var c={}; try{ c=JSON.parse(localStorage.getItem(LS)||'{}')||{}; }catch(e){} return Object.assign({},DEF,c); }
 function save(c){ try{ localStorage.setItem(LS,JSON.stringify(c)); }catch(e){} }
 function esc2(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
 function isTableNoName(o){
  if(!o||!/tavolo/i.test(String(o.order_type||''))) return false;
  var n=String(o.customer_name||'').trim();
  return !n || /^(🍽️?\s*)?(tavolo|sala|cliente)\b[\s\d°n.]*$/i.test(n);
 }
 function slipHtml(o){
  var c=cfg(), url='', ok=false, tbl=''; try{ tbl=bpTableNo(o); }catch(e){}
  try{ url=trackingUrl(o); ok=!!url && !isPrivateUrl(url); }catch(e){}
  var hasPhone=String(o.phone||'').replace(/\D/g,'').length>=6;
  var S='font-family:Arial,Helvetica,sans-serif;color:#000;text-align:center;';
  var qr=ok?'<img src="https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=0&data='+encodeURIComponent(url)+'" alt="QR" style="width:130px;height:130px;display:block;margin:6px auto">':'';
  var msg=ok?(hasPhone?'Inquadra il QR: segui il tuo ordine. Il telefono suona quando è <b>PRONTO</b> 🔔'
    :'Vuoi essere avvisato? Inquadra il QR, inserisci <b>telefono</b> e <b>indirizzo</b> e iscriviti: il telefono suona quando l’ordine è <b>PRONTO</b> 🔔'):'Ti chiamiamo quando l’ordine è pronto.';
  var promo=(c.promo&&c.promoText)?'<div style="margin-top:6px;padding:4px 6px;border:1.5px dashed #000;font-size:12px;font-weight:800">'+esc2(c.promoText)+'</div>':'';
  return '<div class="rc-slip" style="'+S+'padding:8px 6px">'+
   '<div style="font-size:15px;font-weight:900;letter-spacing:.5px">🍕 '+esc2(bpBrandUp())+'</div>'+
   '<div style="font-size:13px;font-weight:800;margin-top:2px">'+(tbl?'TAVOLO '+esc2(tbl):'SALA')+'</div>'+
   '<div style="font-size:44px;font-weight:950;line-height:1.05;margin:4px 0;border:3px solid #000;border-radius:10px;padding:2px 0">#'+esc2(o.id)+'</div>'+
   '<div style="font-size:12px;font-weight:800">Il tuo numero ordine</div>'+qr+
   '<div style="font-size:12.5px;font-weight:700;line-height:1.3">'+msg+'</div>'+promo+'</div>';
 }
 if(typeof buildReceiptHtml==='function'){
  var _b=buildReceiptHtml;
  buildReceiptHtml=function(o,items){
   var h=_b.apply(this,arguments);
   try{ if(cfg().on && isTableNoName(o)) h+='<div style="page-break-after:always;height:0;margin:0;padding:0"></div>'+slipHtml(o); }catch(e){ console.warn('[slip]',e); }
   return h;
  };
 }
 /* sezione nelle Automazioni */
 function sec(){
  var c=cfg();
  return '<div class="au-sec" id="bpSlipSec"><div class="au-row"><label for="bpSlipOn">🧾 Foglio cliente Tavolo (senza nome): numero + QR per seguire l’ordine</label><input type="checkbox" class="au-sw" id="bpSlipOn"'+(c.on?' checked':'')+'></div>'+
   '<div class="au-row"><label for="bpSlipPromo">🎁 Aggiungi la promo sul foglio</label><input type="checkbox" class="au-sw" id="bpSlipPromo"'+(c.promo?' checked':'')+'></div>'+
   '<input id="bpSlipTxt" type="text" maxlength="120" value="'+esc2(c.promoText)+'" style="width:100%;margin-top:6px" placeholder="Testo promo">'+
   '<p class="au-note">Si stampa dopo la ricevuta (anche termica). Con telefono già registrato il foglio dice solo di seguire l’ordine; senza telefono invita a iscriversi con telefono e indirizzo. Le offerte non sono ancora attive: la riga promo resta spenta finché non la accendi.</p></div>';
 }
 setInterval(function(){
  var b=document.querySelector('.au-box'); if(!b||b.querySelector('#bpSlipSec')) return;
  var cl=b.querySelector('#auClose'); if(!cl) return;
  cl.insertAdjacentHTML('beforebegin',sec());
  var on=b.querySelector('#bpSlipOn'), pr=b.querySelector('#bpSlipPromo'), tx=b.querySelector('#bpSlipTxt');
  function w(){ save({on:on.checked,promo:pr.checked,promoText:String(tx.value||'').slice(0,120)}); }
  on.onchange=pr.onchange=w; tx.oninput=w;
 },700);
 window.bpTableSlip={html:slipHtml,cfg:cfg,isTableNoName:isTableNoName};
})();
