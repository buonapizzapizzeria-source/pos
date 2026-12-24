
/* ===== bpCatOrder: ترتيب الأقسام بإيدك (قبل / بعد) — بيتحفظ على الجهاز ===== */
(function(){
if(window.bpCatCmp) return;
var K='bp_cat_order';
function get(){ try{ var a=JSON.parse(localStorage.getItem(K)||'[]'); return Array.isArray(a)?a:[]; }catch(e){ return []; } }
function set(a){ try{ localStorage.setItem(K,JSON.stringify(a)); }catch(e){} }
function base(a,b){ return ((typeof catRank==='function')?catRank(a)-catRank(b):0)||String(a).localeCompare(String(b),'it'); }
window.bpCatCmp=function(a,b){
 var o=get(); if(!o.length||(window.bpLayoutApi&&bpLayoutApi.manual&&bpLayoutApi.manual())) return base(a,b);/* b38.450: l'ordine condiviso vince su quello del dispositivo */
 var i=o.indexOf(a), j=o.indexOf(b);
 if(i>=0&&j>=0) return i-j; if(i>=0) return -1; if(j>=0) return 1; return base(a,b);
};
function $(s,r){ return (r||document).querySelector(s); }
function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
function currentCats(){
 var out=[]; Array.prototype.forEach.call(document.querySelectorAll('#bpmCats .bpm-chip[data-cat]'),function(el){
  var k=el.getAttribute('data-cat'); if(!k||k==='__top'||k==='__all') return;
  var n=el.querySelector('i'); out.push({k:k,n:n?n.textContent:''});
 }); return out;
}
function applyNow(){ var on=$('#bpmCats .bpm-chip.on')||$('#bpmCats .bpm-chip[data-cat]'); if(on) on.click(); }
var list=[];
function icon(k){ try{ return window.bpDrawCat?window.bpDrawCat(k):''; }catch(e){ return ''; } }
function render(){
 var p=$('#bpcoPanel'); if(!p) return; var box=$('.bpco-list',p);
 box.innerHTML=list.map(function(c,i){
  return '<div class="bpco-row" data-i="'+i+'"><span class="bpco-ic" style="background-image:url(\''+icon(c.k)+'\')"></span><b>'+esc(c.k)+'</b><em>'+esc(c.n)+'</em>'
   +'<button type="button" data-a="top"'+(i===0?' disabled':'')+'>⤒</button><button type="button" data-a="up"'+(i===0?' disabled':'')+'>▲</button><button type="button" data-a="down"'+(i===list.length-1?' disabled':'')+'>▼</button></div>';
 }).join('');
}
function refreshSheet(){
 try{
  var sh=$('#bpcSheet'), g=sh&&sh.querySelector('#bpcGrid'); if(!g) return;
  var by={}; Array.prototype.forEach.call(g.querySelectorAll('.bpc-t[data-k]'),function(t){ by[t.getAttribute('data-k')]=t; });
  list.forEach(function(c){ if(by[c.k]) g.appendChild(by[c.k]); });
 }catch(e){}
}
function rebuildSheet(){
 try{
  var sh=$('#bpcSheet'); if(!sh||!sh.classList.contains('open')) return;
  var x=sh.querySelector('.bpc-x'); if(x) x.click();
  setTimeout(function(){ var o=document.getElementById('bpcOpen'); if(o) o.click(); },420);
 }catch(e){}
}
function save(){ set(list.map(function(c){ return c.k; })); refreshSheet(); }
function close(){ var p=$('#bpcoPanel'); if(p) p.remove(); applyNow(); }
function open(){
 if($('#bpcoPanel')) return; list=currentCats(); if(!list.length) return;
 var p=document.createElement('div'); p.id='bpcoPanel';
 p.innerHTML='<div class="bpco-back"></div><div class="bpco-card"><div class="bpco-head"><b>Riordina categorie · ترتيب الأقسام</b><button type="button" class="bpco-x">✕</button></div>'
  +'<div class="bpco-hint">▲ ▼ = sposta di un posto · ⤒ = metti per primo · ⭐ Top e Tutti restano sempre in testa<br class="bp-arh"><span class="bp-arh">▲ ▼ = تحريك مكان واحد · ⤒ = أول القائمة</span></div><div class="bpco-list"></div>'
  +'<div class="bpco-foot"><button type="button" class="bpco-reset">↺ Ripristina · الترتيب الأصلي</button><button type="button" class="bpco-ok">✓ Fatto · تم</button></div></div>';
 document.body.appendChild(p); render();
 p.querySelector('.bpco-back').onclick=close; p.querySelector('.bpco-x').onclick=close; p.querySelector('.bpco-ok').onclick=close;
 p.querySelector('.bpco-reset').onclick=function(){ try{ localStorage.removeItem(K); }catch(e){} close(); rebuildSheet(); };
 p.querySelector('.bpco-list').addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('button[data-a]'); if(!b||b.disabled) return;
  var i=+b.parentNode.getAttribute('data-i'), a=b.getAttribute('data-a'), j=a==='top'?0:(a==='up'?i-1:i+1);
  if(j<0||j>=list.length) return; var it=list.splice(i,1)[0]; list.splice(j,0,it); save(); render();
  var r=p.querySelector('.bpco-row[data-i="'+j+'"]'); if(r&&r.scrollIntoView) r.scrollIntoView({block:'nearest'});
 });
}
document.addEventListener('click',function(e){ var b=e.target.closest&&e.target.closest('.bpco-btn'); if(!b) return; e.preventDefault(); e.stopPropagation(); open(); },true);
function mk(){ var b=document.createElement('button'); b.type='button'; b.className='bpco-btn'; b.title='Riordina categorie · ترتيب الأقسام'; b.textContent='⇅'; return b; }
function ensure(){
 var bar=$('#bpmCats'); if(bar&&!bar.querySelector(':scope > .bpco-btn')) bar.appendChild(mk());
 var hd=$('#bpcSheet .bpc-head'); if(hd&&!hd.querySelector('.bpco-btn')){ hd.insertBefore(mk(),hd.querySelector('.bpc-x')); }
}
var bar0=null,mo=null;
setInterval(function(){
 var bar=$('#bpmCats'); if(bar&&bar!==bar0){ bar0=bar; if(mo) mo.disconnect(); mo=new MutationObserver(function(){ if(!bar.querySelector(':scope > .bpco-btn')) ensure(); }); mo.observe(bar,{childList:true}); }
 ensure();
},1000);
})();

