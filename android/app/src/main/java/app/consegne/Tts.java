package app.consegne;

/** speechSynthesis per la WebView: stessa interfaccia del browser, voce del telefono. */
final class Tts {
  private Tts() { }
  static final String JS = "(function(){if(window.top!==window)return;var q={},n=0,cur=0,vs=[],ls=[];"
      + "function send(o){try{BPNative.postMessage(JSON.stringify(o))}catch(e){}}"
      + "function U(t){this.text=t==null?'':String(t);this.lang='';this.rate=1;this.pitch=1;this.volume=1;this.voice=null;this.onstart=this.onend=this.onerror=null;this._l={}}"
      + "U.prototype.addEventListener=function(k,f){(this._l[k]=this._l[k]||[]).push(f)};U.prototype.removeEventListener=function(k,f){this._l[k]=(this._l[k]||[]).filter(function(x){return x!==f})};"
      + "function fire(u,k){var e={type:k,utterance:u};try{if(u['on'+k])u['on'+k](e)}catch(x){}(u._l[k]||[]).forEach(function(f){try{f.call(u,e)}catch(x){}})}"
      + "var S={paused:false,onvoiceschanged:null,get speaking(){return Object.keys(q).length>0},get pending(){return Object.keys(q).length>1},getVoices:function(){return vs},"
      + "speak:function(u){var id=++n;q[id]=u;if(!u.text.trim()){setTimeout(function(){window.__bpTtsEv(id,'start');window.__bpTtsEv(id,'end')},0);return}send({t:'say',id:id,text:u.text,lang:u.lang||(u.voice&&u.voice.lang)||'it-IT',rate:u.rate,vol:u.volume})},"
      + "cancel:function(){var o=q;q={};send({t:'hush'});Object.keys(o).forEach(function(k){setTimeout(function(){fire(o[k],'end')},0)})},pause:function(){},resume:function(){},addEventListener:function(k,f){ls.push(f)},removeEventListener:function(){}};"
      + "window.__bpTtsEv=function(id,k){var u=q[id];if(!u)return;if(k!=='start')delete q[id];fire(u,k)};"
      + "window.__bpTtsReady=function(l){vs=l.map(function(x){return{lang:x,name:x,voiceURI:x,localService:true,default:x==='it-IT'}});try{if(S.onvoiceschanged)S.onvoiceschanged()}catch(e){}ls.forEach(function(f){try{f()}catch(e){}})};"
      + "try{Object.defineProperty(window,'speechSynthesis',{value:S,configurable:true})}catch(e){window.speechSynthesis=S}window.SpeechSynthesisUtterance=U;})();";
}
