(function(){ /* b38: الاسم والأيقونة من config/ */
 try{ document.title=bpBrandName()+' · '+String(document.title||'').trim(); }catch(e){}
 try{ var m=document.querySelector('meta[name="apple-mobile-web-app-title"]'); if(m) m.setAttribute('content',bpBrandName()); }catch(e){}
 try{ var f=String(bpTplGet('restaurant.faviconUrl','')||''), li=document.querySelector('link[rel="icon"]'); if(f&&li) li.setAttribute('href',f); }catch(e){}
})();