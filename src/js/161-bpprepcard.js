
try{(function(){
var KEY='prep_settings';
function E(i){return document.getElementById(i)}
function setSt(t,k){var s=E('bpPrep_st');if(!s)return;s.textContent=t;s.style.background=k==='err'?'#fef3f2':(k==='ok'?'#ecfdf3':'#f2f4f7');s.style.color=k==='err'?'#b42318':(k==='ok'?'#067647':'#475467');}
async function load(){
 try{
  if(typeof sb==='undefined'||!sb)return;
  var r=await sb.from('bp36_data').select('data').eq('key',KEY).maybeSingle();
  var m=r&&!r.error&&r.data&&r.data.data&&r.data.data.cfg?Number(r.data.data.cfg.min):0;
  var i=E('bpPrep_min');if(i&&document.activeElement!==i)i.value=(m>0?m:20);
  setSt(m>0?'Valore attuale: '+m+' min':'Valore predefinito: 20 min','');
 }catch(e){}
}
async function save(){
 var i=E('bpPrep_min'),b=E('bpPrep_save'),v=Math.round(parseFloat(String(i.value).replace(',','.')));
 if(!(v>=5&&v<=180)){setSt('⚠️ Inserisci un numero tra 5 e 180','err');return;}
 b.disabled=true;setSt('Salvataggio…','');
 try{
  var r=await sb.from('bp36_data').upsert({key:KEY,data:{cfg:{min:v}},updated_at:new Date().toISOString()});
  if(r&&r.error)throw r.error;
  i.value=v;setSt('✅ Salvato: '+v+' min · تم الحفظ','ok');
 }catch(e){setSt('❌ Non salvato: '+((e&&e.message)||'errore'),'err');}
 b.disabled=false;
}
function mount(){
 var grid=document.querySelector('#settingsTab .bp-set-grid');if(!grid||E('bpPrepCard'))return;
 var c=document.createElement('div');c.className='bp-set-card';c.id='bpPrepCard';c.style.borderTopColor='#0e9384';
 c.innerHTML='<div class="bp-set-head"><span class="bp-set-ico" style="background:#f0fdf9;color:#0e9384">⏱️</span><h3>Tempo medio di preparazione · وقت التحضير المتوسط</h3></div>'
 +'<p class="bp-set-desc">Il tempo che il cliente vede nella pagina di tracking («Pronto tra circa X min»). Vale per tutti i dispositivi.</p>'
 +'<div class="bp-set-rows" style="display:flex;flex-direction:column;gap:8px">'
 +'<label style="font-weight:800;font-size:12px">Minuti (5–180)<input id="bpPrep_min" type="number" min="5" max="180" step="1" value="20" style="width:100%;margin-top:3px"></label>'
 +'<div id="bpPrep_st" style="border-radius:10px;padding:8px 10px;font-weight:800;font-size:13px;background:#f2f4f7;color:#475467">…</div>'
 +'<button type="button" id="bpPrep_save" style="min-height:44px;font-weight:900">💾 Salva</button></div>';
 grid.appendChild(c);E('bpPrep_save').onclick=save;load();
}
setInterval(mount,1500);
})()}catch(e){console.error('[bp] prep card',e)}
