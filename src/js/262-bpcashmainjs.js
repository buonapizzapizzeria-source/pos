
(function(){
 function E(i){return document.getElementById(i);}
 function eur(n){return (Math.round(n*100)/100).toFixed(2).replace('.',',')+' €';}
 var DEN=[10,20,30,40,50,100], sig='';
 function total(){try{return bpCartNet(getGrandTotal());}catch(e){return 0;}}
 function given(){try{return bpCashGiven(getGrandTotal());}catch(e){return 0;}}
 function ensure(){
  var a=E('cashCalcArea');if(!a)return null;
  var m=E('bpCashMain');
  if(m&&m.isConnected)return m;
  m=document.createElement('div');m.id='bpCashMain';
  var row=a.querySelector('.calc-row');a.insertBefore(m,row?row.nextSibling:a.firstChild);
  var n=document.createElement('div');n.id='bpCashNote';m.after(n);
  m.addEventListener('click',function(e){
   var b=e.target.closest('button');if(!b)return;
   var v=b.getAttribute('data-v');
   var pay=E('payment');
   if(pay&&pay.value!=='Contanti'){pay.value='Contanti';try{onPaymentMethodChange();}catch(x){}}
   var val=v==='x'?'':(v==='g'?'0':Number(v));
   var inp=E('cashGivenInput');if(inp){inp.value=val;}
   try{renderCart();}catch(x){}
   try{inp&&inp.dispatchEvent(new Event('input',{bubbles:true}));}catch(x){}
   paint(true);
  });
  return m;
 }
 function paint(force){
  var m=ensure();if(!m)return;
  var t=total(),cur=given(),pay=E('payment'),cash=!pay||pay.value==='Contanti';
  var h=DEN.map(function(v){
   var r=(t>0&&v>=t)?'resto '+eur(v-t):(t>0?'mancano '+eur(t-v):'');
   return '<button type="button" data-v="'+v+'" class="'+(cash&&cur===v?'on':'')+'">'+v+' €<small>'+(r||'&nbsp;')+'</small></button>';
  });
  h.push('<button type="button" data-v="g" class="ex'+(cash&&bpCashRaw()==='0'?' on':'')+'">✔ Giusto'+(t>0?' · '+eur(t):'')+'</button>');
  h.push('<button type="button" data-v="x" class="clr">↺ Automatico</button>');
  var note='',cls='';
  if(cash&&bpCashRaw()==='0'&&t>0){note='✔ Importo giusto, nessun resto';}
  else if(cash&&cur>0&&t>0){
   if(cur>t+0.001){note='📝 In nota: [💶 Paga con '+eur(cur)+' · Resto: '+eur(cur-t)+']';cls='big';}
   else if(cur<t-0.001){note='⚠️ Mancano ancora '+eur(t-cur);cls='bad';}
   else note='✔ Importo giusto, nessun resto';
  }else note='Tocca il taglio che il cliente ti dà: il resto va in nota sull\'ordine (stampa termica e telefono).';
  var s2=h.join('')+'|'+note+cls;
  if(!force&&s2===sig)return;sig=s2;
  m.innerHTML=h.join('');var n=E('bpCashNote');if(n){n.textContent=note;n.className=cls;}
 }
 setInterval(function(){try{paint(false);}catch(e){}},500);
 document.addEventListener('input',function(e){if(e.target&&e.target.id==='cashGivenInput')try{paint(true);}catch(x){}},true);
})();
