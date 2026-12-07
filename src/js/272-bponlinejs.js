
window.bpIsOnlineOrder=function(o){ if(!o) return false; return o.source==='online'||!!o.online_pending||/\bONLINE\b/.test(String(o.notes||'')); };
window.bpOnlineRcHtml=function(o){ return bpIsOnlineOrder(o)?'<div class="bp-onl-rc"><i></i><b>🌐 ONLINE</b><span>ORDINE DAL SITO WEB</span><i></i></div>':''; };
