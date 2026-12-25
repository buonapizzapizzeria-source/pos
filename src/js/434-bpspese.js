
/* ===== b38.487 · الكاسا، خطوة «مصاريف» بالشكل الجديد =====
   لوحة أرقام + شبكة أنواع + «الدرج بعدها هيبقى كام». الحفظ كله من csAddMove القديمة بكل طبقاتها (التكرار، اليومية 342، القفل).
   الخانات القديمة موجودة ومتخبية. الرجوع على الجهاز: localStorage.bp_sp_ui='0' */
(function(){
 'use strict';
 var W = window, D = document, R = D.documentElement; if(W.bpSpese) return;
 try{ if(localStorage.getItem('bp_sp_ui') === '0') return; }catch(e){}
 function id(x){ return D.getElementById(x); }
 function L(a, b){ return W.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
 function eur(n){ return '<bdi>' + (Number(n) || 0).toFixed(2).replace('.', ',') + ' €</bdi>'; }
 function set(e, h){ if(e.__h !== h){ e.__h = h; e.innerHTML = h; } }
 var WAGE = 'Collaboratori / stipendi', T = {spesa: ['🧾', 'Spesa', 'مصروف', -1], prelievo: ['🏦', 'Prelievo', 'سحب', -1], versamento: ['➕', 'Entrata', 'دخل', 1]};
 var RS = [['Fornitore', '🚚', 'Fornitore', 'مورّد', 's'], ['Ingredienti / materie prime', '🧀', 'Ingredienti', 'مكونات', 's'], ['Carburante', '⛽', 'Benzina', 'بنزين', 's'], [WAGE, '👷', 'Stipendi', 'يوميات', 's'], ['Manutenzione', '🔧', 'Riparazioni', 'صيانة', 's'], ['Imballaggi', '📦', 'Scatole', 'علب وتغليف', 's'], ['Versamento in banca', '🏦', 'In banca', 'للبنك', 'p'], ['Fondo aggiuntivo', '💰', 'Fondo cassa', 'فكة للدرج', 'v'], ['Incasso arretrato', '🕓', 'Conto vecchio incassato', 'حساب قديم اتحصّل', '-'], ['__other__', '✏️', 'Altro', 'حاجة تانية', 'spv']];
 var S = {t: 'spesa', a: '', r: '', o: '', n: '', ed: 0, all: false, sel: 0, busy: false}, box = null;
 function st(){ try{ return bpCsState(); }catch(e){ return null; } }
 function amt(){ return Math.round((parseFloat(S.a.replace(',', '.')) || 0) * 100) / 100; }
 function rName(r){ var x = RS.filter(function(z){ return z[0] === r; })[0]; return x ? L(x[2], x[3]) : r; }
 function icon(r){ var x = RS.filter(function(z){ return z[0] === r; })[0]; return x ? x[1] : ''; }
 /* اللي اتكتب قبل كده مع نفس النوع: دوسة بدل الكتابة */
 function past(){ var c = {}, out = []; try{ var A = JSON.parse(localStorage.getItem('bp_cassa_days_v1') || '{}'); Object.keys(A).sort().slice(-90).forEach(function(k){ (A[k].moves || []).forEach(function(m){ var n = String(m.note || '').trim(); if(m.reason === S.r && !m.ref && n && n.length < 32) c[n] = (c[n] || 0) + 1; }); }); }catch(e){} out = Object.keys(c).sort(function(a, b){ return c[b] - c[a]; }); return out.slice(0, 6); }
 function build(p){
  if(box && box.isConnected && box.parentNode === p) return;
  box = D.createElement('div'); box.id = 'bpSp'; box.className = 'no-print'; box.setAttribute('data-noar', '1');
  box.innerHTML = '<div class="sp-t"></div><div class="sp-a"></div><div class="sp-r"></div><div class="sp-n"><input type="text" class="o" autocomplete="off"><input type="text" class="n" autocomplete="off"><div class="sp-p"></div></div><div class="sp-g"></div><div class="sp-l"></div>';
  p.insertBefore(box, p.firstChild); box.addEventListener('click', tap); box.addEventListener('input', function(e){ if(e.target.classList.contains('o')) S.o = e.target.value; else S.n = e.target.value; go(); });
 }
 function go(){
  var z = st(), v = amt(), x = T[S.t], ok = v > 0 && S.r && (S.r !== '__other__' || S.o.trim()), after = z && z.c && !(W.bpBlind && bpBlind()) && !R.classList.contains('bp-nototals') ? z.c.expected + x[3] * v : null;
  if(after != null && S.ed){ var m0 = mv(S.ed); if(m0) after -= (T[m0.type] || T.spesa)[3] * m0.amount; }
  set(box.querySelector('.sp-g'), (after != null && v > 0 ? '<p>' + L('Nel cassetto resteranno ', 'الدرج هيبقى فيه ') + '<b>' + eur(after) + '</b></p>' : '') + '<button type="button" class="sv t-' + S.t + '" data-sp="save"' + (ok && !S.busy ? '' : ' disabled') + '>' + (S.busy ? '⏳' : (S.ed ? '✔ ' + L('Salva la modifica', 'احفظ التعديل') : '✔ ' + L('Registra', 'سجّل'))) + (v > 0 ? ' · ' + eur(v) : '') + '</button>' + (!ok && v > 0 && !S.r ? '<small>' + L('Scegli il motivo', 'اختار النوع') + '</small>' : '') + (S.ed ? '<button type="button" class="cn" data-sp="undo">' + L('Annulla la modifica', 'إلغاء التعديل') + '</button>' : ''));
 }
 function mv(i){ var z = st(); return z && (z.D.moves || []).filter(function(m){ return m.id === i; })[0]; }
 function paint(){
  var p = id('csMovesPanel'), z = st(), on = !!(p && z && R.classList.contains('bp-ca')); if(R.classList.contains('bp-sp') !== on) R.classList.toggle('bp-sp', on); if(!on) return; build(p); box.dir = L('ltr', 'rtl'); var q = function(c){ return box.querySelector(c); }, cl = !!z.D.closed; box.classList.toggle('cl', cl);
  set(q('.sp-t'), Object.keys(T).map(function(k){ return '<button type="button" data-sp="t" data-v="' + k + '" class="t-' + k + (k === S.t ? ' on' : '') + '" aria-pressed="' + (k === S.t) + '"><i>' + T[k][0] + '</i>' + L(T[k][1], T[k][2]) + '</button>'; }).join(''));
  set(q('.sp-a'), '<div class="d' + (S.a ? '' : ' z') + '"><bdi>' + (S.a || '0') + ' €</bdi></div><div class="k">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', '⌫'].map(function(k){ return '<button type="button" data-sp="k" data-v="' + k + '"' + (k === '⌫' ? ' aria-label="' + L('Cancella', 'امسح') + '"' : '') + '>' + k + '</button>'; }).join('') + '</div>');
  var f = S.t.charAt(0), l = RS.filter(function(x){ return S.all && x[4] !== '-' || x[4].indexOf(f) >= 0 || x[0] === S.r; });
  set(q('.sp-r'), '<h4>' + (S.t === 'versamento' ? L('Da dove arrivano?', 'جايين منين؟') : L('Per cosa?', 'على إيه؟')) + '</h4><div>' + l.map(function(x){ return '<button type="button" data-sp="r" data-v="' + E(x[0]) + '" class="' + (x[0] === S.r ? 'on' : '') + '" aria-pressed="' + (x[0] === S.r) + '"><i>' + x[1] + '</i>' + L(x[2], x[3]) + '</button>'; }).join('') + (l.length < RS.length - 1 ? '<button type="button" data-sp="all"><i>⋯</i>' + L('Tutti', 'الكل') + '</button>' : '') + '</div>' + (S.t === 'spesa' && /^(Fornitore|Ingred|Imball)/.test(S.r) && W.bp36 && bp36.openForm ? '<button type="button" class="pu" data-sp="buy">📒 ' + L('È una fattura? Segnala negli Acquisti con i prodotti', 'دي فاتورة؟ سجّلها في المشتريات بالأصناف') + '</button>' : S.r === WAGE && W.bpPaghe && W.bpAttApi && bpAttApi.canSee() ? '<button type="button" class="pu" data-sp="pg">👷 ' + L('Segna chi ha lavorato, a giornata o a ore', 'سجّل مين اشتغل، باليوم أو بالساعة') + '</button>' : ''));
  var o = q('.o'), n = q('.n'); o.hidden = S.r !== '__other__'; var po = L('Per cosa? Scrivilo', 'على إيه؟ اكتبها'), pn = S.r === WAGE ? L('Nome del collaboratore', 'اسم الموظف') : S.r === 'Fornitore' ? L('Nome del fornitore', 'اسم المورّد') : L('Nota (facoltativa)', 'ملاحظة (لو حابب)'); if(o.placeholder !== po) o.placeholder = po; if(n.placeholder !== pn) n.placeholder = pn; if(o.value !== S.o) o.value = S.o; if(n.value !== S.n) n.value = S.n;
  set(q('.sp-p'), S.r === WAGE && id('cfW') ? [].map.call(id('cfW').querySelectorAll('button:not(.cf-edit)'), function(b, i){ return '<button type="button" class="wg" data-sp="wg" data-v="' + i + '">⚡ <bdi>' + E(b.textContent) + '</bdi></button>'; }).join('') : S.r ? past().filter(function(x){ return x !== S.n; }).map(function(x){ return '<button type="button" data-sp="p" data-v="' + E(x) + '"><bdi>' + E(x) + '</bdi></button>'; }).join('') : '');
  var cf = id('cashFocus'); if(cf){ var sh = S.t === 'spesa'; if(cf.hidden === sh) cf.hidden = !sh; if(S.r === WAGE && !S.wo){ S.wo = 1; cf.open = true; } else if(S.r !== WAGE) S.wo = 0; }
  go(); list(z, cl);
 }
 function list(z, cl){
  var m = (z.D.moves || []).slice().sort(function(a, b){ return b.id - a.id; }), t = {}; m.forEach(function(x){ t[x.type] = (t[x.type] || 0) + Number(x.amount || 0); });
  set(box.querySelector('.sp-l'), '<h4>' + L('Registrati oggi', 'المتسجّل في اليوم ده') + '</h4>' + (m.length ? '<div class="s">' + ['spesa', 'prelievo', 'versamento'].filter(function(k){ return t[k]; }).map(function(k){ return '<span class="t-' + k + '">' + T[k][0] + ' ' + L(T[k][1], T[k][2]) + ' <b>' + eur(t[k]) + '</b></span>'; }).join('') + '</div>' + m.map(function(x){
   var k = T[x.type] || T.spesa, nt = (x.ref && W.bp36 && bp36.cashNote && bp36.cashNote(x.ref)) || x.note, on = S.sel === x.id;
   return '<div class="i' + (on ? ' on' : '') + '"><button type="button" class="m" data-sp="sel" data-v="' + x.id + '" aria-expanded="' + on + '"><i>' + (icon(x.reason) || k[0]) + '</i><span><b>' + E(icon(x.reason) ? rName(x.reason) : x.reason) + '</b><small>' + (nt ? '<bdi>' + E(nt) + '</bdi> · ' : '') + '<bdi>' + new Date(x.ts).toLocaleTimeString('it-IT', {hour: '2-digit', minute: '2-digit'}) + '</bdi> · <bdi>' + E(String(x.by || '').split('@')[0]) + '</bdi></small></span><strong class="' + (k[3] > 0 ? 'g' : '') + '"><bdi>' + (k[3] > 0 ? '+' : '−') + (Number(x.amount) || 0).toFixed(2).replace('.', ',') + ' €</bdi></strong></button>' + (on && !cl ? '<div class="x">' + (x.ref ? '<button type="button" data-sp="ref" data-v="' + E(x.ref) + '">' + (/^due:/.test(x.ref) ? '🧾 ' + L('Apri l’ordine', 'افتح الأوردر') : '📒 ' + L('Apri negli Acquisti', 'افتحها في المشتريات')) + '</button>' : x.reason === WAGE ? '' : '<button type="button" data-sp="ed" data-v="' + x.id + '">✏️ ' + L('Modifica', 'عدّل') + '</button>') + (x.ref ? '' : '<button type="button" class="w" data-sp="del" data-v="' + x.id + '">🗑 ' + L('Elimina', 'امسح') + '</button>') + '</div>' : '') + '</div>';
  }).join('') : '<p>' + L('Ancora niente. Quello che registri qui entra subito nel conto del cassetto.', 'لسه مفيش. أي حاجة تسجّلها هنا بتدخل في حساب الدرج على طول.') + '</p>'));
 }
 function clear(){ S.a = ''; S.o = ''; S.n = ''; S.ed = 0; }
 async function save(){
  if(S.busy) return; var v = amt(), a = id('csMvAmt'), ed = S.ed; if(!(v > 0) || !S.r) return; S.busy = true; paint();
  try{
   id('csMvType').value = S.t; id('csMvReasonSel').value = S.r; a.value = v; id('csMvReason').value = S.r === '__other__' ? S.o.trim() : S.r; id('csMvNote').value = S.n.trim(); if(ed) W.bpTwinOk = 1;
   await W.csAddMove();
   if(a.value === ''){ if(ed) W.csDropMove(ed); clear(); S.sel = 0; try{ navigator.vibrate && navigator.vibrate([15, 40, 25]); }catch(e){} } else a.value = '';
  }catch(e){ console.error('[spese]', e); } finally{ W.bpTwinOk = 0; S.busy = false; paint(); }
 }
 function tap(e){
  var b = e.target.closest('[data-sp]'); if(!b) return; var k = b.getAttribute('data-sp'), v = b.getAttribute('data-v'); try{ navigator.vibrate && navigator.vibrate(7); }catch(z){}
  if(k === 'k'){ if(v === '⌫') S.a = S.a.slice(0, -1); else if(v === ','){ if(S.a.indexOf(',') < 0) S.a = (S.a || '0') + ','; } else if(!/,\d\d$/.test(S.a) && S.a.replace(',', '').length < 7) S.a = (S.a === '0' ? '' : S.a) + v; }
  else if(k === 't'){ S.t = v; S.all = false; var x = RS.filter(function(z){ return z[0] === S.r; })[0]; if(x && x[4].indexOf(v.charAt(0)) < 0) S.r = ''; if(!S.r && v !== 'spesa') S.r = v === 'prelievo' ? 'Versamento in banca' : 'Fondo aggiuntivo'; }
  else if(k === 'r'){ S.r = S.r === v ? '' : v; if(S.r === '__other__') setTimeout(function(){ box.querySelector('.o').focus(); }, 30); } else if(k === 'all') S.all = true; else if(k === 'p') S.n = v;
  else if(k === 'wg'){ var wb = id('cfW').querySelectorAll('button:not(.cf-edit)')[Number(v)]; if(wb) wb.click(); setTimeout(paint, 400); return; } /* نفس زرار «يوميات بدوسة» */
  else if(k === 'save'){ save(); return; } else if(k === 'undo') clear();
  else if(k === 'pg'){ var zp = st(); bpPaghe.open(zp && zp.date); return; }
  else if(k === 'buy'){ var s = S.r === 'Fornitore' ? S.n.trim() : ''; bp36.openForm(null); if(s && bp36.fillScan) try{ bp36.fillScan({supplier: s, lines: []}); }catch(z){} return; }
  else if(k === 'sel') S.sel = S.sel === Number(v) ? 0 : Number(v); else if(k === 'del') W.csDelMove(Number(v));
  else if(k === 'ref'){ if(/^due:/.test(v)){ if(W.bpOrdSheet) bpOrdSheet.open(v.slice(4)); } else switchTab('purchases'); }
  else if(k === 'ed'){ var m = mv(Number(v)); if(!m) return; S.ed = m.id; S.t = T[m.type] ? m.type : 'spesa'; S.a = String(m.amount).replace('.', ','); var kn = RS.some(function(z){ return z[0] === m.reason; }); S.r = kn ? m.reason : '__other__'; S.o = kn ? '' : m.reason; S.n = m.note || ''; S.sel = 0; box.scrollIntoView({block: 'start', behavior: 'smooth'}); }
  paint();
 }
 setInterval(function(){ var t = id('cassaTab'); if(D.hidden || !t || t.classList.contains('hidden')) return; try{ paint(); }catch(e){ console.warn('[spese]', e); } }, 700);
 D.addEventListener('bplang', function(){ if(box) setTimeout(paint, 30); });
 W.bpSpese = {paint: paint, state: S};
})();
