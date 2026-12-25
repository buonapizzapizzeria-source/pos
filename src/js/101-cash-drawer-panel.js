
/* PANNELLO "CASSA CONTANTI" in cima alla Cassa: focus sul contante + stipendi rapidi */
(function(){
 if(window.__bpCashFocus) return; window.__bpCashFocus = 1;
 /* v121 · stipendi rapidi MODIFICABILI: aggiungi / togli / cambia nome, emoji e importo (salvati su questo dispositivo). h=1 → a ore (importo = €/ora) */
 var WKEY = 'bp_quick_wages_v1';
 /* b38.506: القايمة الافتراضية من جدول العمال (staff_workers) بدل أسماء مكتوبة في الكود؛ آخر نسخة محفوظة على الجهاز عشان الأوفلاين */
 var WDB = 'bp_quick_wages_db', WDEF = []; try{ WDEF = JSON.parse(localStorage.getItem(WDB) || '[]') || []; }catch(e){ WDEF = []; }
 var wAt = 0; async function wLoad(){
  if(Date.now() - wAt < 6e5) return; wAt = Date.now();
  try{ var r = await sb.from('staff_workers').select('name,rate,active,sort,aliases').order('sort').order('name'); if(r.error || !r.data || !r.data.length) return;
   WDEF = r.data.filter(function(x){ return x.active !== false && x.name; }).map(function(x){ var o = {e: '👤', n: x.name, a: Number(x.rate) || 0}; if(/@ora/.test(x.aliases || '')) o.h = 1; return o; }); localStorage.setItem(WDB, JSON.stringify(WDEF)); if(g('cfW')) fill();
  }catch(e){ wAt = Date.now() - 54e4; }
 }
 window.bpWagesRefresh = function(){ wAt = 0; return wLoad(); };
 /* b38.518: قايمة واحدة: العمال من staff_workers (باليوم أو بالساعة)، ومعاهم أي اسم متكتب على الجهاز ده ومش فيهم */
 function one(){ return !!(WDEF.length && window.bpPaghe && window.bpAttApi && bpAttApi.canSee()); }
 function wList(){ if(one()){ var ex = []; try{ ex = (JSON.parse(localStorage.getItem(WKEY) || 'null') || []).filter(function(x){ return x && x.n && !WDEF.some(function(w){ return w.n.toLowerCase() === String(x.n).toLowerCase(); }); }); }catch(e){} return WDEF.concat(ex); } try{ var a = JSON.parse(localStorage.getItem(WKEY) || 'null'); if(Array.isArray(a)) return a.filter(function(x){ return x && x.n; }); }catch(e){} return JSON.parse(JSON.stringify(WDEF)); }
 function wSave(a){ try{ localStorage.setItem(WKEY, JSON.stringify(a)); }catch(e){} }
 var HIDE_KEY = 'bp_cash_hide_cards';
 function g(id){ return document.getElementById(id); }
 function eur(n){ try{ return euro(n); }catch(e){ return Number(n).toFixed(2).replace('.', ',') + ' €'; } }
 function tx(id){ var e = g(id); return e ? e.textContent.trim() : '—'; }
 function css(){
  if(g('cashFocusCss')) return;
  var s = document.createElement('style'); s.id = 'cashFocusCss';
  s.textContent = '#cashFocus{background:var(--bp-card,#fff);border:2px solid #16794b;border-radius:18px;padding:14px;margin:0 0 14px;box-shadow:var(--bp-shadow,none)}' +
   '#cashFocus h2{margin:0 0 8px;font-size:18px}#cashFocus .cf-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-bottom:10px}' +
   '#cashFocus .cf-b{background:var(--bp-soft,#f1f3f8);border-radius:14px;padding:10px 12px}#cashFocus .cf-b small{display:block;color:var(--bp-mute,#6b7280);font-weight:700;font-size:12.5px}#cashFocus .cf-b b{font-size:24px;display:block;margin-top:2px}' +
   '#cashFocus .cf-b.dep{background:#e7f6ec;border:1.5px solid #16794b}#cashFocus .cf-b.dep b{color:#16794b;font-size:28px}' +
   '#cashFocus .cf-s{color:var(--bp-mute,#6b7280);font-size:13px;line-height:1.5;margin-bottom:10px}' +
   '#cashFocus .cf-d{border-radius:14px;padding:10px 12px;font-weight:900;font-size:18px;margin-bottom:10px;background:var(--bp-soft,#f1f3f8)}' +
   '#cashFocus .cf-w{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}#cashFocus .cf-w button,#cashFocus .cf-t button{border:0;border-radius:12px;padding:11px 14px;font-weight:800;font-size:15px;background:#e0e7ff;color:#1e2a78}' +
   '#cashFocus .cf-w button:disabled{opacity:.45}#cashFocus .cf-t{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}#cashFocus .cf-t button{background:var(--bp-soft,#f1f3f8);color:inherit}';
  document.head.appendChild(s);
 }
 function isClosed(){ return !document.querySelector('#csShell button[onclick*="csClose"]'); }
 async function addWage(name, amt){
  var list = g('csMovesList'), t = list ? list.textContent : '';
  if(t.indexOf(name) >= 0 && t.indexOf(eur(amt).replace(/\s/g, '')) >= 0 || (t.indexOf(name) >= 0 && /stipendi/i.test(t) && t.replace(/\s/g, '').indexOf(eur(amt).replace(/\s/g, '')) >= 0)){
   if(!confirm('«' + name + '» ' + eur(amt) + ' sembra già registrato. Registrarlo di nuovo?')) return;
   window.bpTwinOk = 1; /* b38.180: gia' confermato, niente seconda domanda */
  }
  g('csMvType').value = 'spesa'; g('csMvAmt').value = amt; g('csMvReason').value = 'Collaboratori / stipendi'; g('csMvNote').value = name;
  if((await window.csAddMove()) === false) return; /* b38.187: annullato nella scheda giornata */
  try{ rdToast('✅ Stipendio registrato', name + ' · ' + eur(amt)); }catch(e){}
 }
 window.bpWagePay = addWage; /* b38.518: السحب من الدرج من شاشة اليوميات (475) = نفس الطريق ده */
 function hourly(x){
  var h = prompt(x.n + ': quante ore ha lavorato? (' + eur(x.a) + ' all\'ora)', '2'); if(h === null) return;
  h = parseFloat(String(h).replace(',', '.')); if(!(h > 0)) return alert('Ore non valide.');
  addWage(x.n + ' (' + h + 'h × ' + x.a + ')', Math.round(h * x.a * 100) / 100);
 }
 function fill(){
  var w = g('cfW'); if(!w) return; cfCss(); w.innerHTML = '';
  wList().forEach(function(x){
   var b = document.createElement('button'); b.type = 'button';
   b.className = x.h ? 'hh' : 'dd'; b.textContent = (x.e ? x.e + ' ' : '') + x.n + (x.h ? ' · ⏱ ' + eur(x.a) + '/h' : ' · ' + eur(x.a));
   b.onclick = function(){ if(x.h) hourly(x); else addWage(x.n, x.a); }; w.appendChild(b);
  });
  var eb = document.createElement('button'); eb.type = 'button'; eb.className = 'cf-edit'; eb.textContent = '✏️ Modifica'; eb.onclick = function(){ if(one()){ var c = null; try{ c = csCurDrawer(); }catch(e){} bpPaghe.open(c && c.day); } else editWages(); }; w.appendChild(eb);
  upd();
 }
 function cfCss(){
  if(g('cfEdCss')) return;
  var st = document.createElement('style'); st.id = 'cfEdCss';
  st.textContent =
   '#cfEd{position:fixed;inset:0;z-index:2147483600;background:rgba(15,23,60,.62);display:flex;align-items:flex-end;justify-content:center;backdrop-filter:blur(2px)}' +
   '#cfEd .sh{background:#f6f7fd;width:100%;max-width:640px;max-height:92vh;display:flex;flex-direction:column;border-radius:26px 26px 0 0;overflow:hidden;box-shadow:0 -12px 40px rgba(0,0,0,.35);color:#1b2147;animation:cfUp .18s ease-out}' +
   '@keyframes cfUp{from{transform:translateY(40px);opacity:.4}to{transform:none;opacity:1}}' +
   '#cfEd .hd{background:linear-gradient(135deg,#3b4fd8,#6a3fd0 60%,#c2410c);color:#fff;padding:16px 18px 14px}' +
   '#cfEd .hd b{font-size:20px;display:block}#cfEd .hd small{display:block;opacity:.88;font-size:12.5px;margin-top:3px;line-height:1.35}' +
   '#cfEd .bd{overflow:auto;padding:12px;-webkit-overflow-scrolling:touch}' +
   '#cfEd .pc{background:#fff;border-radius:18px;padding:11px;margin-bottom:10px;border:2px solid #dfe4fb;border-left:7px solid #3b4fd8;box-shadow:0 2px 8px rgba(40,50,120,.08)}' +
   '#cfEd .pc.h{border-color:#fbe0c8;border-left-color:#ea6a12}' +
   '#cfEd .r1,#cfEd .r2{display:flex;gap:8px;align-items:center}#cfEd .r2{margin-top:9px}' +
   '#cfEd input[type=text],#cfEd input[type=number]{border:2px solid #dfe4fb;border-radius:12px;padding:10px;font-size:16px;font-weight:700;box-sizing:border-box;min-width:0;background:#fbfcff;color:#1b2147;outline:0}' +
   '#cfEd input:focus{border-color:#6a3fd0;background:#fff}' +
   '#cfEd .em{width:54px;text-align:center;font-size:22px!important;padding:6px!important}#cfEd .nm{flex:1}' +
   '#cfEd .del{flex:0 0 auto;border:0;border-radius:12px;padding:11px 13px;font-size:16px;background:#fde8e6;color:#b42318}' +
   '#cfEd .sg{display:flex;flex:1;background:#eef0fb;border-radius:12px;padding:3px;gap:3px}' +
   '#cfEd .sg button{flex:1;border:0;border-radius:10px;padding:9px 4px;font-weight:800;font-size:13.5px;background:transparent;color:#5a638f;white-space:nowrap}' +
   '#cfEd .pc:not(.h) .sg button[data-m=d]{background:#3b4fd8;color:#fff;box-shadow:0 2px 6px rgba(59,79,216,.4)}' +
   '#cfEd .pc.h .sg button[data-m=h]{background:#ea6a12;color:#fff;box-shadow:0 2px 6px rgba(234,106,18,.4)}' +
   '#cfEd .am{display:flex;align-items:center;gap:6px;flex:0 0 auto}#cfEd .am input{width:84px;text-align:center}#cfEd .am span{font-size:12.5px;font-weight:800;color:#5a638f;min-width:46px}' +
   '#cfEd .ft{display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:#fff;border-top:1px solid #e3e7fb}' +
   '#cfEd .ft button{border:0;border-radius:14px;padding:13px 12px;font-weight:800;font-size:15px}' +
   '#cashFocus .cf-w button.dd{background:linear-gradient(135deg,#e0e7ff,#cdd7ff);color:#1e2a78;box-shadow:0 2px 0 #b3c0f5}' +
   '#cashFocus .cf-w button.hh{background:linear-gradient(135deg,#ffedd5,#fed7aa);color:#9a3412;box-shadow:0 2px 0 #f5b97d}' +
   '#cashFocus .cf-w button.cf-edit{background:#16794b;color:#fff;box-shadow:0 2px 0 #0f5a38}';
  document.head.appendChild(st);
 }
 function editWages(){
  cfCss();
  var old = g('cfEd'); if(old) old.remove();
  var o = document.createElement('div'); o.id = 'cfEd';
  o.innerHTML = '<div class="sh"><div class="hd"><b>⚡ Stipendi rapidi</b><small>📅 Giornata = importo fisso al tocco · ⏱ Ore = importo per ora (chiede le ore al tocco)</small></div><div class="bd" id="cfEdRows"></div>' +
   '<div class="ft"><button type="button" data-add style="flex:1;background:#e0e7ff;color:#1e2a78">➕ Aggiungi</button><button type="button" data-def style="background:#fef3c7;color:#92400e">↺</button><button type="button" data-x style="background:#eef0fb;color:#3a4270">✕</button><button type="button" data-s style="flex:1.2;background:linear-gradient(135deg,#16a34a,#15803d);color:#fff">✔ Salva</button></div></div>';
  document.body.appendChild(o);
  var rows = o.querySelector('#cfEdRows');
  function addRow(x){
   var r = document.createElement('div'); r.className = 'pc' + (x.h ? ' h' : ''); r.setAttribute('data-h', x.h ? '1' : '0');
   r.innerHTML = '<div class="r1"><input type="text" class="em" data-e value="' + esc(x.e || '') + '" maxlength="4"><input type="text" class="nm" data-n placeholder="Nome" value="' + esc(x.n || '') + '"><button type="button" class="del" data-del>🗑</button></div>' +
    '<div class="r2"><div class="sg"><button type="button" data-m="d">📅 Giornata</button><button type="button" data-m="h">⏱ Ore</button></div><div class="am"><input type="number" data-a inputmode="decimal" step="0.5" value="' + (x.a == null ? '' : x.a) + '"><span data-u>' + (x.h ? '€ / ora' : '€ / giorno') + '</span></div></div>';
   rows.appendChild(r);
  }
  wList().forEach(addRow);
  o.onclick = function(e){
   var t = e.target, m = t.closest('[data-m]');
   if(m){ var r = m.closest('.pc'), h = m.getAttribute('data-m') === 'h'; r.classList.toggle('h', h); r.setAttribute('data-h', h ? '1' : '0'); r.querySelector('[data-u]').textContent = h ? '€ / ora' : '€ / giorno'; return; }
   if(t.closest('[data-del]')) t.closest('.pc').remove();
   else if(t.closest('[data-add]')){ addRow({e: '💶', n: '', a: ''}); var n = rows.querySelectorAll('[data-n]'); n[n.length - 1].focus(); }
   else if(t.closest('[data-def]')){ rows.innerHTML = ''; WDEF.forEach(addRow); }
   else if(t.closest('[data-s]')){
    var out = []; Array.prototype.forEach.call(rows.children, function(r){
     var n = r.querySelector('[data-n]').value.trim(), a = parseFloat(String(r.querySelector('[data-a]').value).replace(',', '.'));
     if(!n || !(a >= 0)) return;
     var it = {e: r.querySelector('[data-e]').value.trim(), n: n, a: a}; if(r.getAttribute('data-h') === '1') it.h = 1; out.push(it);
    });
    wSave(out); o.remove(); fill(); try{ rdToast('✅ Stipendi rapidi salvati', out.length + ''); }catch(_){}
   }
   else if(t.closest('[data-x]') || t === o) o.remove();
  };
 }
 function build(){
 var shell = g('csShell'); if(!shell || g('cashFocus')) return;
 css();
 var host = g('csMovesList'); if(!host || !host.parentNode) return;
 var p = document.createElement('details'); p.id = 'cashFocus'; p.className = 'ux-wages';
 p.innerHTML = '<summary>⚡ Stipendi rapidi</summary><div class="cf-w" id="cfW"></div>';
 host.parentNode.insertBefore(p, host);
 fill(); wLoad();
}
function upd(){
 var p = g('cashFocus'); if(!p) return;
 var closed = isClosed();
 Array.prototype.forEach.call(g('cfW').querySelectorAll('button:not(.cf-edit)'), function(b){ b.disabled = closed; });
}
function tick(){ try{ build(); upd(); }catch(e){ try{ bpWarn(e); }catch(_){} } }
 setInterval(tick, 600);
})();
