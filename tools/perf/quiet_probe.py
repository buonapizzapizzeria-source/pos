"""What keeps the page non-quiet after DOMContentLoaded (prevents curtain lift)."""
import sys,json,time
repo=sys.argv[1]; dev=sys.argv[2] if len(sys.argv)>2 else 'phone-portrait'
sys.argv=[sys.argv[0],repo,'/dev/null']
import measure as M
from playwright.sync_api import sync_playwright
INIT=r'''
window.__qp=[];(function w(){if(window.__bpShowAppRan){window.__qpShow=performance.now();return}setTimeout(w,10)})();
document.addEventListener('DOMContentLoaded',function(){var t0=performance.now();window.__qpDcl=t0;
 function d(n){if(!n||n.nodeType!==1)return n&&n.nodeName;var s=n.tagName.toLowerCase();if(n.id)s+='#'+n.id;else if(n.className&&typeof n.className=='string')s+='.'+n.className.trim().split(/\s+/).slice(0,2).join('.');return s}
 function vis(n){return !!n&&(n===document.body||(n.isConnected&&n.getClientRects().length>0))}
 function same(a,b){if(a.length!==b.length||!a.length)return false;for(var i=0;i<a.length;i++){var x=a[i],y=b[i];if(x.nodeType!==y.nodeType||x.nodeName!==y.nodeName)return false;if(x.nodeType===3?x.data!==y.data:(x.nodeType===1&&x.outerHTML!==y.outerHTML))return false}return true}
 function real(r){if(r.type==='attributes'){if(r.oldValue===r.target.getAttribute(r.attributeName))return false;return vis(r.target.parentElement||r.target)}if(same(r.removedNodes,r.addedNodes))return false;return vis(r.target)}
 new MutationObserver(function(rs){var t=Math.round(performance.now()-t0);rs.forEach(function(r){if(!real(r))return;
  var k=r.type=='attributes'?('A '+d(r.target)+' @'+r.attributeName+(r.attributeName=='class'?' '+(r.oldValue||'')+' -> '+r.target.className:'')):('C '+d(r.target)+' +'+r.addedNodes.length+'-'+r.removedNodes.length+' '+[].map.call(r.addedNodes,d).slice(0,2).join(','));
  if(window.__qp.length<20000)window.__qp.push([t,k.slice(0,200)]);})}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeOldValue:true,attributeFilter:['class','style','hidden']});
});'''
srv=M.serve();port=srv.server_address[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--disable-gpu']);ctx=b.new_context(**M.DEVICES[dev],service_workers='block',locale='it-IT')
    s={'access_token':M.jwt(),'token_type':'bearer','expires_in':7200,'expires_at':int(time.time())+7200,'refresh_token':'r','user':{'id':'u1','email':'demo@example.com'}}
    ctx.add_init_script('try{localStorage.setItem("sb-jfgizazsjjgzyhqfngnl-auth-token",%s);localStorage.setItem("bp_role_demo@example.com","manager")}catch(e){}'%json.dumps(json.dumps(s)))
    ctx.add_init_script(INIT)
    p=ctx.new_page();M.route_all(p);p.goto('http://127.0.0.1:%d/index.html'%port);p.wait_for_timeout(5000)
    qp=p.evaluate('window.__qp');cur=p.evaluate('[window.__bpCurtain, window.__qpShow-window.__qpDcl, window.__qpDcl]')
print('curtain',cur,'records',len(qp))
from collections import Counter,defaultdict
# quiet gaps
ts=sorted(set(t for t,_ in qp));gaps=[(a,b-a) for a,b in zip(ts,ts[1:]) if b-a>=160]
print('first gap>=160ms after DCL:',gaps[:3])
c=Counter(k for t,k in qp if t<3000);last=defaultdict(int);first={}
for t,k in qp: last[k]=max(last[k],t);first.setdefault(k,t)
for k,n in c.most_common(45): print('%4d  %5d..%5d  %s'%(n,first[k],last[k],k))
