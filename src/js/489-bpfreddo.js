/* ===== b38.536 · «جاهز وبيبرد» =====
   كل أوردر «Pronto» بقاله كام دقيقة: علامة على كارته في الطلبات، وفي الجرس، ونداء لو طوّل. الوقت من order_events، ولو مش موجود من ساعة ما الجهاز شافه جاهز.
   النداء للي بيتوصّل على طول بعد الحد، وللي هيستلم بعد ما ميعاده يعدّي بس (لسه ما جاش وقته = مش غلطة حد). الحد على الجهاز ده: bp_fr_m (الأساسي 12 دقيقة). */
(function(){
 'use strict';
 if(window.bpFreddo) return;
 var R = {}, sent = {}, busy = 0, at = 0;
 try{ R = JSON.parse(localStorage.getItem('bp_rdy_at') || '{}') || {}; }catch(e){}
 function L(a, b){ return window.bpL ? bpL(a, b) : a; }
 function E(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
 function lim(){ var n = 0; try{ n = Number(localStorage.getItem('bp_fr_m')); }catch(e){} return n >= 3 && n <= 60 ? n : 12; }
 function staff(){ var a = document.getElementById('app'); return !!a && !a.classList.contains('hidden') && /^(manager|cashier)$/.test(window.BP_ROLE || ''); }
 function st(o){ try{ return normStatus(o.status); }catch(e){ return o.status; } }
 function dom(o){ return /consegna|domicilio/i.test(o.order_type || ''); }
 function due(o){ try{ return window.__pz.h.targetMs(o).ms; }catch(e){ return NaN; } }
 function future(o){ try{ return getOrderUrgencyMeta(o).type === 'future'; }catch(e){ return false; } }
 function list(){ try{ return (orders || []).filter(function(o){ return st(o) === 'Pronto'; }); }catch(e){ return []; } }
 function mins(o){ var t = R[o.id]; return t ? Math.max(0, Math.floor((Date.now() - t) / 6e4)) : null; }
 function save(){ try{ localStorage.setItem('bp_rdy_at', JSON.stringify(R)); }catch(e){} }
 async function sync(){
  var l = list(), ids = {}, miss = []; l.forEach(function(o){ ids[o.id] = 1; if(!R[o.id]) miss.push(o); }); var ch = 0; Object.keys(R).forEach(function(k){ if(!ids[k]){ delete R[k]; delete sent[k]; ch = 1; } }); if(!miss.length){ if(ch) save(); return; }
  if(busy) return; busy = 1; var ev = {}; try{ var r = await sb.from('order_events').select('order_id,to_status,at').in('order_id', miss.map(function(o){ return o.id; })).eq('to_status', 'Pronto').order('at', {ascending: true}).limit(400); if(r.error) throw r.error; (r.data || []).forEach(function(x){ ev[x.order_id] = new Date(x.at).getTime(); }); }catch(e){}
  miss.forEach(function(o){ var t = ev[o.id] || Date.now(); R[o.id] = Math.min(t, Date.now()); }); busy = 0; save(); }
 function lv(o){ var m = mins(o); if(m == null || future(o)) return ''; return m >= lim() ? 'r' : m >= lim() * .6 ? 'y' : 'g'; }
 function chip(o){ var m = mins(o), v = lv(o); if(st(o) !== 'Pronto' || m == null || !v || m < 1) return ''; return '<em class="fr ' + v + '">♨️ ' + L('pronto da ', 'جاهز من ') + (m < 60 ? m + L(' min', ' د') : Math.floor(m / 60) + L('h ', 'س ') + (m % 60) + L(' min', ' د')) + '</em>'; }
 function late(){ return list().filter(function(o){ var m = mins(o), d = due(o); return m != null && m >= lim() && m < 180 && !future(o) && (dom(o) || isNaN(d) || d <= Date.now()); }).sort(function(a, b){ return R[a.id] - R[b.id]; }); }
 function call(){ var md = 2, rp = 5; try{ md = bpAv.m('fred'); rp = bpAv.rep('fred'); }catch(e){} if(!md) return; var n = Date.now(), l = late().filter(function(o){ var s = sent[o.id]; return !s || (rp > 0 && s.n < 3 && n - s.t >= rp * 6e4); }); if(!l.length) return; l.forEach(function(o){ sent[o.id] = {t: n, n: (sent[o.id] ? sent[o.id].n : 0) + 1}; });
  var o = l[0], w = o.customer_name || '#' + o.id; try{ bpFlash('♨️ ' + (l.length > 1 ? L(l.length + ' ordini si raffreddano', l.length + ' أوردر جاهزين وبيبردوا') : L('Si raffredda: ', 'بيبرد: ') + w + ' · ' + mins(o) + L(' min', ' د')), true); }catch(e){} if(md >= 2) try{ __bpCt.beep(md === 3 ? (l.length > 1 ? l.length + ' ordini pronti si raffreddano' : 'L’ordine di ' + w + ' è pronto da ' + mins(o) + ' minuti') : ''); }catch(e){} }
 function open(){ var V = {v: 'x', html: function(){ var l = list().filter(function(o){ return mins(o) != null && !future(o); }).sort(function(a, b){ return R[a.id] - R[b.id]; });
   return ['<div class="ti0"><b>♨️ ' + L('Pronti che aspettano', 'جاهز ومستني') + '</b><small>' + L('dal più vecchio', 'الأقدم الأول') + '</small></div>', (l.length ? l.map(function(o){ return '<button type="button" class="av-r" data-os-a="fro" data-v="' + o.id + '" style="--c:' + ({r: '#9c2018', y: '#b8720a'}[lv(o)] || '#1f6b43') + '"><i>' + (dom(o) ? '🛵' : '🛍️') + '</i><span><b><bdi>' + E(o.customer_name || '#' + o.id) + '</bdi></b><small><bdi>#' + o.id + '</bdi></small></span><u class="n">' + mins(o) + '′</u></button>'; }).join('') : '<p class="mu">👍 ' + L('Nessun ordine fermo', 'مفيش أوردر واقف') + '</p>') +
    '<div class="fr-s"><span>' + L('Avvisa dopo', 'نادي بعد') + '</span><button type="button" data-os-a="frm" data-v="-1" aria-label="-">−</button><b>' + lim() + '′</b><button type="button" data-os-a="frm" data-v="1" aria-label="+">+</button></div>']; },
   tap: function(a, v){ if(a === 'frm'){ try{ localStorage.setItem('bp_fr_m', Math.max(3, Math.min(60, lim() + Number(v)))); }catch(e){} bpOrdSheet.draw(); return; } if(a === 'fro'){ bpOrdSheet.close(); setTimeout(function(){ try{ bpOrdSheet.open(v); }catch(e){ console.warn('[freddo]', e); } }, 40); return; } return false; }}; bpOrdSheet.push(V); }
 setInterval(function(){ if(document.hidden || !staff()) return; sync().then(function(){ if(Date.now() - at > 15000){ at = Date.now(); call(); } }); }, 5000);
 window.bpFreddo = {chip: chip, late: late, mins: mins, open: open, sync: sync, call: call, lim: lim, at: function(){ return R; }};
})();
