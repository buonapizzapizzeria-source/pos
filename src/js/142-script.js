
/* ===== uxQuick · annulla: torna indietro di un passo nel carrello ===== */
(function(){
 var st=[],last=null,ls='',busy=false,btn=null;
 function snap(){var a=[];try{cart.forEach(function(v,k){a.push([k,JSON.parse(JSON.stringify(v))]);});}catch(e){}return a;}
 function sig(a){try{return JSON.stringify(a);}catch(e){return '';}}
 function ui(){if(!btn){btn=document.createElement('button');btn.id='qsUndo';btn.type='button';btn.innerHTML='↶ <span>Annulla · تراجع</span>';btn.onclick=undo;document.body.appendChild(btn);}var m=document.getElementById('bpMenu');btn.style.display=(st.length&&m&&m.offsetParent)?'flex':'none';}
 function undo(){if(!st.length)return;var a=st.pop();busy=true;try{cart.clear();a.forEach(function(e){cart.set(e[0],e[1]);});renderCart();}catch(e){console.warn(e);}busy=false;last=snap();ls=sig(last);ui();try{bpFlash('↶ Annullato');}catch(e){}}
 last=snap();ls=sig(last);
 bpCartAfter(function(){if(!busy){var cur=snap(),cs=sig(cur);if(cs!==ls){if(!cur.length)st=[];else st.push(last);if(st.length>25)st.shift();last=cur;ls=cs;}}ui();});
 setInterval(ui,1200);
})();
