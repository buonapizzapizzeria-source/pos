import sys,json,time,re,os
sys.argv=[sys.argv[0],sys.argv[1],'/dev/null']; dev=os.environ.get('DEV','phone-portrait')
sys.path.insert(0,'/home/claude/voice')
import measure as M
from playwright.sync_api import sync_playwright
INIT=r'''(function(){window.__hp=[];var t0=performance.now();
function rec(kind,el,name,val){try{var st=(new Error).stack.split('\n').slice(3,7).join(' | ');__hp.push([Math.round(performance.now()-t0),kind,el,name,String(val).slice(0,80),st])}catch(e){}}
var CL=DOMTokenList.prototype;['add','remove','toggle','replace'].forEach(function(m){var o=CL[m];CL[m]=function(){var own=this.__own;if(own===undefined){own=null}try{if(this===document.documentElement.classList||(document.body&&this===document.body.classList))rec('cls.'+m,this===document.documentElement.classList?'html':'body','',[].slice.call(arguments).join(','))}catch(e){}return o.apply(this,arguments)}});
var SA=Element.prototype.setAttribute;Element.prototype.setAttribute=function(n,v){if(this===document.documentElement||this===document.body)rec('attr',this.nodeName,n,v);return SA.apply(this,arguments)};
var D=Object.getOwnPropertyDescriptor(Element.prototype,'className');Object.defineProperty(Element.prototype,'className',{get:D.get,set:function(v){if(this===document.documentElement||this===document.body)rec('className',this.nodeName,'',v);D.set.call(this,v)},configurable:true});
var SP=CSSStyleDeclaration.prototype.setProperty;CSSStyleDeclaration.prototype.setProperty=function(n,v){try{if(this===document.documentElement.style||(document.body&&this===document.body.style))rec('style',this===document.documentElement.style?'html':'body',n,v)}catch(e){}return SP.apply(this,arguments)};
})();'''
srv=M.serve();port=srv.server_address[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--disable-gpu']);ctx=b.new_context(**M.DEVICES[dev],service_workers='block',locale='it-IT')
    s={'access_token':M.jwt(),'token_type':'bearer','expires_in':7200,'expires_at':int(time.time())+7200,'refresh_token':'r','user':{'id':'u1','email':'demo@example.com'}}
    ctx.add_init_script('try{localStorage.setItem("sb-jfgizazsjjgzyhqfngnl-auth-token",%s)}catch(e){}'%json.dumps(json.dumps(s)))
    if os.environ.get('BP_LS'): ctx.add_init_script('try{var o=%s;for(var k in o)localStorage.setItem(k,o[k])}catch(e){}'%os.environ['BP_LS'])
    ctx.add_init_script(INIT)
    p=ctx.new_page();M.route_all(p)
    p.goto('http://127.0.0.1:%d/index.html'%port);p.wait_for_timeout(7000)
    R=p.evaluate('__hp'); fin=p.evaluate('[document.documentElement.className,document.body.className,document.documentElement.getAttribute("style"),document.body.getAttribute("style"),document.documentElement.dir,document.documentElement.lang,JSON.stringify(Object.keys(localStorage))]')
    dcl=p.evaluate('performance.getEntriesByType("navigation")[0].domContentLoadedEventStart')
print('DCL',round(dcl)); print('FINAL',fin)
seen={}
for t,k,el,n,v,st in R:
    m=re.findall(r'index\.html:(\d+)',st); parts=[M.part_of('index.html',int(x)).replace('js/','')+':'+x for x in m][:2]
    key=(k,el,n,v,tuple(parts))
    if key in seen: seen[key][1]+=1; continue
    seen[key]=[t,1]
for (k,el,n,v,parts),(t,c) in sorted(seen.items(),key=lambda x:x[1][0]):
    print(t,c,k,el,n,v,parts)
