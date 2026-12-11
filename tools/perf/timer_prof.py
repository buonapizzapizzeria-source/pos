"""Steady-state cost of setInterval callbacks (per creation site). usage: timer_prof.py <repo> [secs] [device]"""
import sys,json,time,re,os
from collections import defaultdict
repo=sys.argv[1]; secs=int(sys.argv[2]) if len(sys.argv)>2 else 20; dev=sys.argv[3] if len(sys.argv)>3 else 'phone-portrait'
sys.argv=[sys.argv[0],repo,'/dev/null']
import measure as M
from playwright.sync_api import sync_playwright
INIT=r'''(function(){Error.stackTraceLimit=40;var S=window.setInterval,R=window.__tp={};var mo=null,live=false;
function mk(){if(mo||!document.documentElement)return;mo=new MutationObserver(function(){});mo.observe(document.documentElement,{subtree:true,childList:true,attributes:true,characterData:true,attributeOldValue:true})}
window.__tpStart=function(){mk();live=true;for(var k in R){R[k].n=0;R[k].ms=0;R[k].mut=0;R[k].max=0}};
window.setInterval=function(fn,ms){var st=(new Error).stack.split('\n').slice(2).join('|');if(typeof fn!=='function')return S.apply(this,arguments);
 var a=[].slice.call(arguments,2);var r=R[st]||(R[st]={st:st,ms0:ms,n:0,ms:0,mut:0,max:0,c:0,smp:{}});r.c++;
 return S.call(this,function(){if(!live)return fn.apply(this,a);if(mo)mo.takeRecords();var t=performance.now();try{return fn.apply(this,a)}finally{var d=performance.now()-t;r.n++;r.ms+=d;if(d>r.max)r.max=d;if(mo){var rs=mo.takeRecords();r.mut+=rs.length;rs.forEach(function(q){var t=q.target,dd=t.nodeType==1?(t.tagName.toLowerCase()+(t.id?'#'+t.id:(t.className&&typeof t.className=='string'?'.'+t.className.trim().split(/\s+/)[0]:''))):('#'+t.nodeName+'<'+(t.parentNode&&(t.parentNode.id||t.parentNode.tagName)));var k=q.type+' '+dd+(q.attributeName?' @'+q.attributeName:'')+(q.type=='childList'?' +'+q.addedNodes.length+'-'+q.removedNodes.length:'');r.smp[k]=(r.smp[k]||0)+1})}}},ms)};})();'''
srv=M.serve();port=srv.server_address[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--disable-gpu']);ctx=b.new_context(**M.DEVICES[dev],service_workers='block',locale='it-IT')
    s={'access_token':M.jwt(),'token_type':'bearer','expires_in':7200,'expires_at':int(time.time())+7200,'refresh_token':'r','user':{'id':'u1','email':'demo@example.com'}}
    ctx.add_init_script('try{localStorage.setItem("sb-jfgizazsjjgzyhqfngnl-auth-token",%s)}catch(e){}'%json.dumps(json.dumps(s)))
    if os.environ.get('BP_LS'): ctx.add_init_script('try{var o=%s;for(var k in o)localStorage.setItem(k,o[k])}catch(e){}'%os.environ['BP_LS'])
    ctx.add_init_script(INIT)
    p=ctx.new_page();M.route_all(p);errs=[];p.on('pageerror',lambda e:errs.append(str(e)[:120]))
    p.goto('http://127.0.0.1:%d/index.html'%port);p.wait_for_timeout(6000)
    p.evaluate('__tpStart()');p.wait_for_timeout(secs*1000)
    R=p.evaluate('Object.values(window.__tp)')
rx=re.compile(r'(index\.html|[\w./-]+\.js)[^:]*:(\d+):\d+')
def site(st):
    for fr in st.split('|'):
        if '<anonymous>' in fr or 'eval at' in fr: continue
        m=rx.search(fr)
        if not m: continue
        part=M.part_of(m.group(1),int(m.group(2)))
        if any(w in part for w in M.TIMER_WRAPPERS): continue
        return '%s:%s'%(part.replace('js/',''),m.group(2))
    return '?'
agg=defaultdict(lambda:[0,0,0.0,0,0.0,0]);SMP=defaultdict(dict)
for r in R:
    k=(site(r['st']),r['ms0']);a=agg[k];a[0]+=r['c'];a[1]+=r['n'];a[2]+=r['ms'];a[3]+=r['mut'];a[4]=max(a[4],r['max'])
    for kk,vv in r.get('smp',{}).items(): SMP[k][kk]=SMP[k].get(kk,0)+vv
rows=sorted(agg.items(),key=lambda kv:-kv[1][2])
tot=sum(v[2] for _,v in rows);totn=sum(v[1] for _,v in rows);totm=sum(v[3] for _,v in rows)
print('intervals sites %d, created %d, runs %d in %ds, total %.0f ms (%.1f%% CPU), mutations %d, errs %s'%(len(rows),sum(v[0] for _,v in rows),totn,secs,tot,tot/secs/10,totm,errs[:3]))
print('%-62s %6s %4s %6s %8s %7s %6s'%('site','every','cnt','runs','ms','max','mut'))
for (k,ms0),v in rows[:int(sys.argv[4]) if len(sys.argv)>4 else 40]:
    print('%-62s %6s %4d %6d %8.1f %7.1f %6d'%(k[:62],ms0,v[0],v[1],v[2],v[4],v[3]))
json.dump([[k,ms0]+v for (k,ms0),v in rows],open('/tmp/tp_%s.json'%('main' if 'main_wt' in repo else 'new'),'w'))

print()
for (k,ms0),v in rows:
    if v[3]: print(k, ms0, v[3]); [print('     ',n,x) for x,n in sorted(SMP[(k,ms0)].items(),key=lambda z:-z[1])[:6]]
