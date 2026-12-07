(function(){ /* b38: شعار واسم الفرع ومدينته من config/ (قبل الترجمة ونسخ الشعار) */
 var n=bpBrandName(), c=bpCity(), logo=String(bpTplGet('restaurant.logoUrl','')||'');
 var img=document.querySelector('img.logo61');
 if(img){ if(logo){ img.setAttribute('src',logo); img.setAttribute('alt',n); } else { var sp=img.parentNode; img.remove(); if(sp) sp.textContent='🍕'; } }
 var lc=document.querySelector('img[data-logo-copy]'); if(lc) lc.setAttribute('alt',n);
 var hs=document.querySelector('.brand > span:not(.logo)');
 if(hs&&hs.firstChild&&hs.firstChild.nodeType===3) hs.firstChild.nodeValue='\n '+n+'\n ';
 var h1=document.querySelector('#loginScreen h1'); if(h1) h1.textContent='\n '+n+' · Cassa POS\n ';
 var p=h1&&h1.nextElementSibling; if(p&&c) p.textContent='\n '+c+' · Sistema Gestione Ordini & Consegne\n ';
})();