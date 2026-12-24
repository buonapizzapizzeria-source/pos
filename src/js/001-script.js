/* b38.432: زرار الرجوع: شاشات بتقفل نفسها الأول. دالة ترجّع true = اتعاملت معاه */
window.__bpBack = [];
window.addEventListener('popstate', function(e){ for(var i = window.__bpBack.length - 1; i >= 0; i--){ try{ if(window.__bpBack[i]()){ e.stopImmediatePropagation(); return; } }catch(x){} } });
window.BP_BUILD="voice-v2026-12-22-b38.499";