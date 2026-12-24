/* ===== b38.470 · صورة المنتج الحقيقية في أي شاشة + زراير الهيدر ما تغطيش المحتوى =====
   bpPic(اسم)  = صورة صنف المخزن: المنيو (مشروبات، مقليات، حلو، علب، سناك) وبعده صورة المكوّن. من غير بيتزات، لأن Funghi وTonno وOlive أسماء بيتزات كمان.
   bpPicM(اسم) = صورة صنف مبيوع (أي قسم). الاتنين بيرجّعوا '' لو مفيش صورة حقيقية، والشاشة تحط الإيموجي بتاعها. */
(function(){
 'use strict';
 var D = document, W = window, R = D.documentElement; if(W.bpPic) return;
 /* صور أصناف مخزن مش موجودة في المنيو: الاسم بحروف صغيرة ← ملف في img/ */
 var EX = W.BP_MG_IMG = W.BP_MG_IMG || {};
 [['alluminio rotolo', 'alluminio'], ['farina 00', 'farina'], ['impasto pizza', 'impasto-pizza'], ['impasto pane', 'impasto-pane'], ['pane burger', 'pane-burger'], ['burger', 'burger'], ['olio di semi di girasole', 'olio-semi'], ['cheddar', 'cheddar'], ['panna', 'panna'], ['scatole aperte normale', 'aperta'], ['scatole chiusa normale', 'chiusa'], ['scatole pizza maxi', 'maxi'], ['scatole calzone', 'calzone']].forEach(function(x){ if(!EX[x[0]]) EX[x[0]] = 'img/mg/' + x[1] + '.webp'; });
 /* الصورة العامة لـCheddar (كانت بري) وPanna (كانت تلات صوصات) تتصلح في كل الشاشات */
 ['bpPh', 'ingIcon'].forEach(function(k){ var o = W[k]; if(typeof o === 'function') W[k] = function(n){ var x = n0(n); return x === 'cheddar' || x === 'panna' ? '<img class="ing-real" alt="" decoding="async" src="' + EX[x] + '">' : o.apply(this, arguments); }; });
 var AL = {'vaschetta piccola': 'vaschetta kebab (piccola)', 'vaschette piccole': 'vaschetta kebab (piccola)', 'vaschette grande': 'vaschetta kebab (grande)', 'vaschetta grande': 'vaschetta kebab (grande)', 'patatine': 'patatine fritte', 'donner box': 'doner box', 'cheddar sticks': 'cheddar stikes'};
 var NOT = {cheddar: 1, panna: 1}; /* صورة المكوّن العامة ليهم غلط (بري / تلات صوصات) */
 var OK = /bevand|fritt|dolc|bustin|snack|vaschett/i;
 function n0(s){ return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim(); }
 function img(u){ return u ? '<img class="bpp" alt="" decoding="async" loading="lazy" draggable="false" src="' + String(u).replace(/&/g, '&amp;').replace(/"/g, '&quot;') + '">' : ''; }
 var ix = null, src = null, len = -1;
 function menu(){
  var m = []; try{ m = allMenu || []; }catch(e){}
  if(ix && src === m && len === m.length) return ix; src = m; len = m.length; ix = {all: {}, st: {}};
  m.forEach(function(p){ var k = n0(p.name); if(!ix.all[k]) ix.all[k] = p; if(OK.test(p.category || '') && !ix.st[k]) ix.st[k] = p; }); return ix;
 }
 function ph(p){ try{ return p && W.bpPhotoSrc ? bpPhotoSrc(p) : ''; }catch(e){ return ''; } }
 function ing(n){ if(NOT[n0(n)]) return ''; var h = ''; try{ h = W.bpPh ? String(bpPh(n, '')) : ''; }catch(e){} return /ing-real|bp-badge|"ph has"/.test(h) ? h : ''; }
 W.bpPic = function(n){ var k = n0(n); if(!k) return ''; if(EX[k]) return img(EX[k]); var m = menu().st; return img(ph(m[AL[k] || k] || m[k])) || ing(n); };
 W.bpPicM = function(n){
  var k = n0(n), m = menu().all; if(!k) return ''; var p = m[k] || m[k.replace(/^(pizza|menu) /, '')] || m['pizza ' + k]; if(p) return img(ph(p));
  var h = k.split(/\s*[\/+|]\s*/); if(h.length > 1){ p = h.map(function(x){ return m[x.replace(/^(1\/2|½|⅓|¼|meta|mezza)\s*/, '')]; }).filter(Boolean)[0]; if(p) return img(ph(p)); }
  return '';
 };

 /* الهيدر خرج من الشاشة = زرايره (🔔 🚗 🎧) تختفي معاه وما تغطيش المحتوى */
 var hdr = null, io = null, out = false;
 function set(){ R.classList.toggle('bp-hdup', out && (W.scrollY || R.scrollTop || 0) > 8); }
 function watch(){
  var h = D.querySelector('#app header') || D.querySelector('header'); if(h === hdr || !W.IntersectionObserver) return; if(io) io.disconnect(); hdr = h; out = false; if(!h) return set();
  io = new IntersectionObserver(function(l){ var e = l[l.length - 1]; out = e.boundingClientRect.height > 0 && e.intersectionRatio < 0.6; set(); }, {threshold: [0, 0.3, 0.6, 0.9]}); io.observe(h);
 }
 watch(); setInterval(watch, 3000); D.addEventListener('scroll', function(){ if(out) set(); }, {passive: true});
 var TABS = ['new', 'orders'];
 function tab(){ var b = D.querySelector('.tabs button.active[data-tab]'); R.classList.toggle('bp-noctr', !!b && TABS.indexOf(b.getAttribute('data-tab')) < 0); R.classList.toggle('bp-ctrh', !!b && TABS.indexOf(b.getAttribute('data-tab')) >= 0); }
 tab(); setInterval(tab, 1500); D.addEventListener('click', function(){ setTimeout(tab, 30); });
 var o = W.switchTab; if(typeof o === 'function') W.switchTab = function(){ var r = o.apply(this, arguments); try{ tab(); }catch(e){} return r; };
})();
