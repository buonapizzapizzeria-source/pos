
(function(){ try{
 var SEL='.order-note,.kr-note,.rc-note-alert,.rc-pz-note,.rc-customer-box';
 var RX=/(📞\s*(?:Piattaforma|Cliente)\s*:\s*)(\+?\d[\d ]{5,}\d)/;
 function linkify(root){
  var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null), nodes=[], n;
  while((n=w.nextNode())){ if(RX.test(n.nodeValue) && !(n.parentNode&&n.parentNode.closest&&n.parentNode.closest('a.bpc-tel'))) nodes.push(n); }
  nodes.forEach(function(tn){
   var txt=tn.nodeValue, frag=document.createDocumentFragment(), m, rx=new RegExp(RX.source,'g'), last=0;
   while((m=rx.exec(txt))){
    frag.appendChild(document.createTextNode(txt.slice(last,m.index)+m[1]));
    var a=document.createElement('a'); a.className='bpc-tel'; a.href='tel:'+m[2].replace(/[^\d+]/g,''); a.textContent=m[2];
    a.addEventListener('click',function(e){ e.stopPropagation(); });
    frag.appendChild(a); last=m.index+m[0].length;
   }
   frag.appendChild(document.createTextNode(txt.slice(last)));
   tn.parentNode.replaceChild(frag,tn);
  });
 }
 var t=null, todo=new Set();
 function add(n){ var p=n.nodeType===1?n:n.parentNode; if(!p||!p.closest) return; var up=p.closest(SEL); if(up){ todo.add(up); return; } if(n.nodeType===1&&n.firstElementChild!==null){ var q=n.querySelectorAll(SEL); for(var i=0;i<q.length;i++) todo.add(q[i]); } }
 function scan(){ t=null; var l=todo; todo=new Set(); l.forEach(function(el){ try{ if(el.isConnected) linkify(el); }catch(e){} }); }
 new MutationObserver(function(list){ for(var i=0;i<list.length;i++){ var a=list[i].addedNodes; for(var j=0;j<a.length;j++) add(a[j]); } if(todo.size&&!t) t=setTimeout(scan,250); }).observe(document.body,{childList:true,subtree:true});
 Array.prototype.forEach.call(document.querySelectorAll(SEL),linkify);
}catch(err){ console.error('[bp] tellink',err); } })();
