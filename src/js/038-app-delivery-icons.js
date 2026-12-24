
/* App Delivery: pagamento salvato come "Altro" (compatibile con ordini esistenti), mostrato come App Delivery */
window.bpIsDue=function(o){ return String((o&&o.payment_method)||'').toLowerCase().indexOf('da pagare')>=0; };
window.bpIsApp=function(o){ return String((o&&o.payment_method)||'').toLowerCase().indexOf('altro')>=0; };
window.bpPayLabel=function(pm){ return /^altro$/i.test(String(pm||'').trim()) ? 'App Delivery' : String(pm==null?'':pm); };
/* UXI: icone SVG colorate e distinte (pagamento + tipo ordine) */
window.UXI={
 due:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="currentColor"/><path d="M12 6.8V12l3.6 2.2" fill="none" class="ds" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 cash:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="2.5" fill="currentColor"/><circle cx="12" cy="12" r="3" class="d"/><circle cx="5.8" cy="12" r="1" class="d"/><circle cx="18.2" cy="12" r="1" class="d"/></svg>',
 card:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2.5" fill="currentColor"/><rect x="2" y="8.8" width="20" height="3.2" class="d"/><rect x="5" y="14.4" width="6" height="2" rx="1" class="d"/></svg>',
 app:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="2" width="11" height="20" rx="3" fill="currentColor"/><rect x="8.5" y="5" width="7" height="11" rx="1" class="d"/><circle cx="12" cy="19" r="1" class="d"/></svg>',
 dom:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5.5" cy="17.5" r="3" fill="currentColor"/><circle cx="18.5" cy="17.5" r="3" fill="currentColor"/><path d="M8.5 17.5h6l-2.4-7.5H9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 10l1.6-3.2h3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><rect x="2" y="8" width="6.5" height="4.5" rx="1.4" fill="currentColor"/></svg>',
 rit:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 9V7a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M4.5 9h15l-1 11a1.6 1.6 0 0 1-1.6 1.5H7.1A1.6 1.6 0 0 1 5.5 20z" fill="currentColor"/><path d="M9 12.8a3 3 0 0 0 6 0" fill="none" class="ds" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>',
 tav:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5.6" fill="currentColor"/><circle cx="12" cy="12" r="3" class="d"/><path d="M3.2 3.5v4.2a1.6 1.6 0 0 0 3.2 0V3.5M4.8 3.5V21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M20.8 21V3.5c-2 1.3-3 3.6-3 6.5h3" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
window.bpPayKind=function(pm){ var s=String(pm==null?'':pm).trim().toLowerCase(); if(s.indexOf('da pagare')>=0) return 'due'; return s==='altro'||s.indexOf('altro')>=0?'app':(s.indexOf('carta')>=0?'card':'cash'); };
/* b38.486 · Buoni pasto: علامة في ملاحظات الأوردر [🎫 Buoni 2x7.00]. المصدر الوحيد: bpBn(o) = البونات، bpNet(o) = اللي فاضل كاش أو بطاقة (payment_method = طريقة دفع الباقي) */
window.BP_BN_RE=/\s*\[🎫\s*Buoni\s+(\d+)\s*x\s*([\d.,]+)\]/i;
window.bpBnOf=function(notes,total){ var m=BP_BN_RE.exec(String(notes||'')); if(!m) return null; var n=+m[1], v=Number(m[2].replace(',','.'))||0, raw=Math.round(n*v*100)/100; if(!(raw>0)) return null; return {n:n, v:v, raw:raw, tot:Math.min(raw, Math.max(0, Math.round((Number(total)||0)*100)/100))}; };
window.bpBn=function(o){ return o ? bpBnOf(o.notes, o.total) : null; };
window.bpNet=function(o){ var b=bpBn(o), t=Number(o&&o.total)||0; return b ? Math.round((t-b.tot)*100)/100 : t; };
window.bpBnTx=function(b){ return b.n+'x'+b.v.toFixed(2).replace('.',','); };
window.bpPayTx=function(o){ var l=bpPayLabel(o.payment_method||'Contanti'), b=bpBn(o); if(!b) return l; var r=bpNet(o); return 'Buoni pasto '+bpBnTx(b)+(r>0?' + '+l+' '+r.toFixed(2).replace('.',','):''); };
window.bpPayIcon=function(pm){ var k=bpPayKind(pm); return '<span class="uxi uxi-'+k+'" data-pay="'+(k==='app'?'Altro':k==='card'?'Carta':k==='due'?'Da pagare':'Contanti')+'">'+window.UXI[k]+'</span>'; };
window.bpTypeIcon=function(t){ var s=String(t||'').toLowerCase(), k=/consegna|domicilio/.test(s)?'dom':(/tavolo/.test(s)?'tav':'rit'); return '<span class="uxi uxi-'+k+'">'+window.UXI[k]+'</span>'; };
(function(){ var st=document.createElement('style'); st.textContent='.cassa-card.app{border-top-color:#f79009}'; document.head.appendChild(st); })();
