
(function(){
 function sync(){
  var lab=document.querySelector('#bpMenu .bpm-search'), big=document.getElementById('bpmMic');
  if(!lab||!big) return;
  var b=document.getElementById('bpmMicIn');
  if(!b){
   b=document.createElement('button'); b.type='button'; b.id='bpmMicIn'; b.title='Cerca a voce'; b.textContent='\uD83C\uDFA4';
   b.addEventListener('mousedown',function(e){e.preventDefault();});
   b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var g=document.getElementById('bpmMic'); if(g) g.click();});
  }
  var pad=document.getElementById('bpmPadBtn');
  if(pad && pad.parentNode===lab){ if(pad.previousSibling!==b) lab.insertBefore(b, pad); }
  else if(b.parentNode!==lab){ lab.appendChild(b); }
  b.classList.toggle('on', big.classList.contains('on'));
 }
 setInterval(function(){ try{ sync(); }catch(e){} }, 300);
})();
