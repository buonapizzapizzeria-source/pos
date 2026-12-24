
(function(){
'use strict';
if(window.__bpGuide) return; window.__bpGuide = true;
var D = window.BP_GUIDE_DATA || {sections: [], changelog: []};
var LK = 'bp_guide_lang', SK = 'bp_guide_seen';
var lang = 'ar'; try{ var sv = localStorage.getItem(LK); if(sv === 'it' || sv === 'ar') lang = sv; else if(window.BPAR && BPAR.isOn && !BPAR.isOn()) lang = 'it'; /* b38.15: senza scelta salvata la guida segue la lingua dell'app */ }catch(e){}
var UI = {
  ar: {secs: 'الأقسام', title: '📖 دليل الاستخدام', q: '🔍 ابحث في الدليل…', news: '🆕 الجديد', go: '🔗 افتح هذا القسم', none: 'لا توجد نتائج.', ver: 'إصدار الدليل', upd: 'آخر تحديث'},
  it: {secs: 'Sezioni', title: '📖 Guida all\'uso', q: '🔍 Cerca nella guida…', news: '🆕 Novità', go: '🔗 Apri questa sezione', none: 'Nessun risultato.', ver: 'Versione guida', upd: 'Aggiornata il'}
};
var TABMAP = {orders: 'ordini', cassa: 'cassa', purchases: 'acquisti', analytics: 'report', menu: 'menu', inventory: 'magazzino', settings: 'permessi'};
var q = '', ov = null;
function T(o){ return (o && (o[lang] || o.ar || o.it)) || ''; }
function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }
function rich(x){ return esc(x).replace(/&amp;(amp|lt|gt|quot);/g, '&$1;').replace(/&lt;(\/?)(b|i|u|br|code|small)\s*\/?&gt;/g, '<$1$2>'); }
var SEARCHING = false;
function tint(c){ return /^#[0-9a-f]{6}$/i.test(c || '') ? c + '1f' : 'var(--g-soft)'; }
function vars(c){ c = /^#[0-9a-f]{3,8}$/i.test(c || '') ? c : '#c8281e'; return '--sc:' + c + ';--sct:' + tint(c); }
function plain(x){ return String(x == null ? '' : x).replace(/<[^>]*>/g, ''); }
function cell(c){ return typeof c === 'string' ? rich(c) : rich(T(c)); }
function cellTxt(c){ return typeof c === 'string' ? c : T(c); }
function txtOf(b){
  var a = [];
  if(b.ar || b.it) a.push(T(b));
  if(b.text) a.push(b.text);
  if(b.t === 'old') b.blocks.forEach(function(x){ a.push(txtOf(x)); });
  (b.items || []).forEach(function(i){ a.push(T(i)); if(i.lbl) a.push(i.lbl); if(i.blocks) i.blocks.forEach(function(x){ a.push(txtOf(x)); }); });
  (b.head || []).forEach(function(h){ a.push(cellTxt(h)); });
  (b.rows || []).forEach(function(r){ r.forEach(function(c){ a.push(cellTxt(c)); }); });
  return a.join(' ').toLowerCase();
}
function blockHtml(b){
  var h = '';
  switch(b.t){
    case 'p': return '<p class="g-p">' + rich(T(b)) + '</p>';
    case 'h': return '<h3 class="g-h">' + rich(T(b)) + '</h3>';
    case 'old': return '<details class="g-old"' + (SEARCHING ? ' open' : '') + '><summary>' + (lang === 'ar' ? 'تفاصيل أكتر (شرح قديم، شكل الزراير ممكن يكون اتغيّر)' : 'Altri dettagli (testo precedente: i pulsanti possono essere cambiati)') + '</summary>' + b.blocks.map(blockHtml).join('') + '</details>'; /* b38.503 */
    case 'tip': return '<div class="g-call g-tip">💡 ' + rich(T(b)) + '</div>';
    case 'warn': return '<div class="g-call g-warn">⚠️ ' + rich(T(b)) + '</div>';
    case 'steps': return '<ol class="g-steps">' + b.items.map(function(i){ return '<li>' + rich(T(i).replace(/^\d+\)\s*/, '')) + '</li>'; }).join('') + '</ol>';
    case 'btns': return '<div>' + b.items.map(function(i){ return '<div class="g-row"><span class="g-btn">' + esc(i.ico) + ' ' + esc(i.lbl) + '</span><span class="g-d">' + rich(T(i)) + '</span></div>'; }).join('') + '</div>';
    case 'formula': return '<div class="g-formula"><code>' + esc(b.text) + '</code><small>' + rich(T(b)) + '</small></div>';
    case 'flow': return '<div class="g-flow">' + b.items.map(function(i, k){ return (k ? '<span class="g-arr">➜</span>' : '') + (i.go ? '<a class="g-node g-link" href="#gs-' + esc(i.go) + '" data-gs="' + esc(i.go) + '"><i>' + esc(i.ico) + '</i>' + esc(T(i)) + '</a>' : '<div class="g-node"><i>' + esc(i.ico) + '</i>' + esc(T(i)) + '</div>'); }).join('') + '</div>';
    case 'table':
      h = '<div class="g-tw"><table><thead><tr>' + b.head.map(function(c){ return '<th>' + cell(c) + '</th>'; }).join('') + '</tr></thead><tbody>';
      b.rows.forEach(function(r){ h += '<tr>' + r.map(function(c, j){ var th = b.head[j] != null ? plain(cellTxt(b.head[j])) : ''; return '<td' + (th ? ' data-th="' + esc(th) + '"' : '') + '>' + cell(c) + '</td>'; }).join('') + '</tr>'; });
      return h + '</tbody></table></div>';
    case 'tabs':
      return '<div class="g-tabs"><div class="g-tb">' + b.items.map(function(i, k){ return '<button type="button" class="g-tbtn' + (k === 0 ? ' on' : '') + '" data-i="' + k + '">' + esc(i.ico || '') + ' ' + esc(T(i)) + '</button>'; }).join('') + '</div><div class="g-tp">' +
        b.items.map(function(i, k){ return '<div class="g-tpn" data-i="' + k + '"' + ((k === 0 || SEARCHING) ? '' : ' hidden') + '>' + (i.blocks || []).map(blockHtml).join('') + '</div>'; }).join('') + '</div></div>';
  }
  return '';
}
function secHtml(s, blocks){
  var h = '<section class="g-sec" id="gs-' + s.id + '" style="' + vars(s.color) + '"><div class="g-sh"><span class="g-ico">' + s.icon + '</span><div><h2>' + esc(T(s.title)) + '</h2><p>' + esc(T(s.summary)) + '</p></div></div><div class="g-sb">';
  h += blocks.map(blockHtml).join('');
  if(s.tab) h += '<button type="button" class="g-go" data-gotab="' + esc(s.tab) + '">' + UI[lang].go + '</button>';
  return h + '</div></section>';
}
function newsHtml(){
  var L = (D.changelog || []).slice().reverse();
  return '<section class="g-sec" id="gs-novita" style="' + vars('#ca8a04') + '"><div class="g-sh"><span class="g-ico">🆕</span><div><h2>' + UI[lang].news + '</h2><p>' + UI[lang].ver + ' ' + esc(D.version) + ' · ' + UI[lang].upd + ' ' + esc(D.updated) + '</p></div></div><div class="g-sb">' +
    L.map(function(e){ return '<div class="g-log"><b>' + esc(e.date) + ' · v' + esc(e.ver) + '</b>' + esc(T(e)) + '</div>'; }).join('') + '</div></section>';
}
function render(){
  if(!ov) return;
  var box = ov.querySelector('.g-box'), body = ov.querySelector('.g-body'), nav = ov.querySelector('.g-nav'), ql = q.trim().toLowerCase();
  box.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr'); box.setAttribute('lang', lang);
  ov.querySelector('.g-title').textContent = UI[lang].title.replace(/^📖\s*/, '');
  ov.querySelector('.g-ver').textContent = UI[lang].ver + ' ' + (D.version || '') + ' · ' + UI[lang].upd + ' ' + (D.updated || '');
  ov.querySelector('.g-q').placeholder = UI[lang].q;
  [].forEach.call(ov.querySelectorAll('.g-lang button'), function(b){ b.classList.toggle('on', b.getAttribute('data-l') === lang); });
  nav.innerHTML = D.sections.map(function(s){ return '<a href="#gs-' + s.id + '" data-gs="' + s.id + '" style="' + vars(s.color) + '"><i>' + s.icon + '</i><b>' + esc(T(s.title)) + '</b><small>' + esc(T(s.summary)) + '</small></a>'; }).join('') + '<a href="#gs-novita" data-gs="novita" style="' + vars('#ca8a04') + '"><i>🆕</i><b>' + esc(UI[lang].news.replace(/^🆕\s*/, '')) + '</b><small>' + UI[lang].ver + ' ' + esc(D.version) + '</small></a>';
  var out = '', n = 0;
  SEARCHING = !!ql;
  D.sections.forEach(function(s){
    var blocks = s.blocks;
    if(ql){
      var head = (T(s.title) + ' ' + T(s.summary)).toLowerCase();
      blocks = head.indexOf(ql) >= 0 ? s.blocks : s.blocks.filter(function(b){ return txtOf(b).indexOf(ql) >= 0; });
      if(!blocks.length) return;
    }
    n++; out += secHtml(s, blocks);
  });
  if(!ql || UI[lang].news.toLowerCase().indexOf(ql) >= 0 || (D.changelog || []).some(function(e){ return T(e).toLowerCase().indexOf(ql) >= 0; })){ out += newsHtml(); n++; }
  body.innerHTML = '<div class="g-col">' + (n ? out : '<div class="g-empty">' + UI[lang].none + '</div>') + '</div>';
  spy();
}
function build(){
  if(ov) return ov;
  ov = document.createElement('div'); ov.id = 'bpGuide'; ov.setAttribute('data-noar', ''); ov.hidden = true;
  if(!document.getElementById('bpGuideFont')){ try{ var fl = document.createElement('link'); fl.id = 'bpGuideFont'; fl.rel = 'stylesheet'; fl.href = 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;600;700&display=swap'; document.head.appendChild(fl); }catch(e){} }
  ov.innerHTML = '<div class="g-box" role="dialog" aria-modal="true"><div class="g-top"><div class="g-brand"><span class="g-logo">📖</span><div class="g-tt"><b class="g-title"></b><small class="g-ver"></small></div></div>' +
    '<div class="g-tools"><button type="button" class="g-secbtn" aria-expanded="false"><span>☰</span><b>▾</b></button><input type="search" class="g-q" autocomplete="off" enterkeyhint="search"></div>' +
    '<div class="g-lang"><button type="button" data-l="ar">عربي</button><button type="button" data-l="it">Italiano</button></div><button type="button" class="g-x" aria-label="Close">✕</button></div>' +
    '<div class="g-main"><nav class="g-nav"></nav><div class="g-body"></div></div></div>';
  document.body.appendChild(ov);
  ov.addEventListener('click', function(e){
    var t = e.target;
    if(t === ov || t.closest('.g-x')){ close(); return; }
    if(t.closest('.g-secbtn')){ navOpen(!ov.querySelector('.g-box').classList.contains('nav-open')); return; }
    var l = t.closest('[data-l]'); if(l){ lang = l.getAttribute('data-l'); render(); return; }
    var tb = t.closest('.g-tbtn'); if(tb){ var wrap = tb.closest('.g-tabs'), ix = tb.getAttribute('data-i'); [].forEach.call(wrap.children[0].children, function(x){ x.classList.toggle('on', x === tb); }); [].forEach.call(wrap.children[1].children, function(pn){ pn.hidden = pn.getAttribute('data-i') !== ix; }); return; }
    var g = t.closest('[data-gs]'); if(g){ e.preventDefault(); var hadQ = !!q; q = ''; ov.querySelector('.g-q').value = ''; if(hadQ) render(); navOpen(false); scrollTo(g.getAttribute('data-gs')); return; }
    var go = t.closest('[data-gotab]'); if(go){ var tab = go.getAttribute('data-gotab'); close(); try{ if(typeof switchTab === 'function') switchTab(tab); }catch(x){} }
  });
  ov.querySelector('.g-q').addEventListener('input', function(){ q = this.value; navOpen(false); render(); ov.querySelector('.g-body').scrollTop = 0; });
  ov.querySelector('.g-q').addEventListener('focus', function(){ navOpen(false); });
  ov.querySelector('.g-body').addEventListener('scroll', function(){ if(spyT) return; spyT = requestAnimationFrame(function(){ spyT = 0; spy(); }); }, {passive: true});
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && ov && !ov.hidden){ if(ov.querySelector('.g-box').classList.contains('nav-open')) navOpen(false); else close(); } });
  return ov;
}
var spyT = 0, curSec = null;
function navOpen(on){
  if(!ov) return; var box = ov.querySelector('.g-box'), b = ov.querySelector('.g-secbtn');
  box.classList.toggle('nav-open', !!on); if(b) b.setAttribute('aria-expanded', on ? 'true' : 'false');
  if(on){ var a = ov.querySelector('.g-nav a.on'); if(a && a.scrollIntoView) try{ a.scrollIntoView({block: 'nearest'}); }catch(e){} }
}
function spy(){
  if(!ov) return;
  var body = ov.querySelector('.g-body'), secs = body.querySelectorAll('.g-sec'), top = body.getBoundingClientRect().top + 90, id = secs.length ? secs[0].id : null;
  for(var i = 0; i < secs.length; i++){ if(secs[i].getBoundingClientRect().top <= top) id = secs[i].id; else break; }
  id = id ? id.replace(/^gs-/, '') : null;
  if(id === curSec && ov.querySelector('.g-nav a.on')) return; curSec = id;
  var lbl = UI[lang].secs, btns = ov.querySelectorAll('.g-nav [data-gs]');
  for(var k = 0; k < btns.length; k++){ var on = btns[k].getAttribute('data-gs') === id; btns[k].classList.toggle('on', on); if(on){ lbl = btns[k].querySelector('i').textContent + ' ' + btns[k].querySelector('b').textContent; if(window.innerWidth >= 980) try{ btns[k].scrollIntoView({block: 'nearest'}); }catch(e){} } }
  var sb = ov.querySelector('.g-secbtn span'); if(sb) sb.textContent = '☰ ' + lbl;
}
function scrollTo(id, inst){
  var el = id && document.getElementById('gs-' + id), body = ov.querySelector('.g-body');
  if(el) body.scrollTo({top: body.scrollTop + el.getBoundingClientRect().top - body.getBoundingClientRect().top - 10, behavior: inst ? 'auto' : 'smooth'}); else body.scrollTop = 0;
}
/* mentre la guida è aperta: viewport = larghezza reale dello schermo (anche telefono in orizzontale), niente zoom indietro */
var vpSaved = null;
function vpHold(on){
  try{
    var m = document.querySelector('meta[name="viewport"]'); if(!m) return;
    if(on){ if(vpSaved === null) vpSaved = m.getAttribute('content') || ''; window.__bpVpHold = true; m.setAttribute('content', 'width=device-width,initial-scale=1,minimum-scale=1,maximum-scale=5,user-scalable=yes,viewport-fit=cover'); }
    else if(vpSaved !== null){ var v = vpSaved; vpSaved = null; window.__bpVpHold = false; m.setAttribute('content', v); setTimeout(function(){ try{ window.dispatchEvent(new Event('resize')); }catch(e){} }, 60); }
  }catch(e){}
}
function open(id){
  if(window.bpL) lang = bpL('it', 'ar'); /* b38.485: لغة البرنامج، والزرار جوّاه للمرة دي */
  build(); vpHold(true); q = ''; ov.querySelector('.g-q').value = ''; navOpen(false); curSec = null; render(); ov.hidden = false; document.body.style.overflow = 'hidden';
  try{ localStorage.setItem(SK, D.version); }catch(e){}
  setTimeout(function(){ scrollTo(id, 1); }, 80); fab();
}
function close(){ if(ov){ ov.hidden = true; navOpen(false); } vpHold(false); document.body.style.overflow = ''; fab(); }
window.bpGuideOpen = open; window.bpGuideClose = close;

/* ---- pulsante ❓ contestuale ---- */
var fb = null;
function curTab(){ var a = document.querySelector('.tabs [data-tab].active'); return a ? a.getAttribute('data-tab') : null; }
function fab(){
  var app = document.getElementById('app'), tab = curTab(), id = tab && TABMAP[tab];
  var show = !!(app && !app.classList.contains('hidden') && id && !(ov && !ov.hidden));
  if(show && !fb){
    fb = document.createElement('button'); fb.type = 'button'; fb.id = 'bpGuideFab'; fb.setAttribute('data-noar', ''); fb.textContent = '❓';
    fb.title = 'Guida · دليل'; fb.addEventListener('click', function(){ open(TABMAP[curTab()] || 'nuovo'); });
    document.body.appendChild(fb);
  }
  if(fb){ fb.hidden = !show; var seen = null; try{ seen = localStorage.getItem(SK); }catch(e){} fb.classList.toggle('new', seen !== D.version); }
}
/* ---- scheda in Impostazioni ---- */
function settingsCard(){
  var grid = document.querySelector('#settingsTab .bp-set-grid');
  if(!grid || document.getElementById('bpGuideCard')) return;
  var c = document.createElement('div'); c.id = 'bpGuideCard'; c.className = 'bp-set-card'; c.setAttribute('data-noar', ''); c.style.borderTopColor = '#175cd3';
  c.innerHTML = '<div class="bp-set-head"><span class="bp-set-ico" style="background:#eff8ff;color:#175cd3">📖</span><h3>' + (window.bpL ? bpL('Guida', 'دليل الاستخدام') : 'Guida') + '</h3></div>' +
    '<p class="bp-set-desc">' + (window.bpL ? bpL('Spiegazione completa di ogni sezione.', 'شرح كامل لكل قسم.') : '') + '</p>' +
    '<button type="button" class="blue" id="bpGuideOpenBtn">📖 ' + (window.bpL ? bpL('Apri la guida', 'افتح الدليل') : 'Apri la guida') + '</button>';
  grid.insertBefore(c, grid.firstChild);
  c.querySelector('#bpGuideOpenBtn').addEventListener('click', function(){ open('nuovo'); });
}
setInterval(function(){ if(document.hidden&&window.BP_PERF&&BP_PERF.kitchen!==0) return; try{ fab(); settingsCard(); }catch(e){} }, 800);
})();

