"""Final-state equivalence: computed style + rect of every element, per screen, for a repo dir.
usage: python3 equiv.py <repo> <out.json> [device]"""
import sys, json, time
repo, out = sys.argv[1], sys.argv[2]; dev = sys.argv[3] if len(sys.argv) > 3 else 'phone-portrait'
sys.argv = [sys.argv[0], repo, '/dev/null']
import measure as M
from playwright.sync_api import sync_playwright
SNAP = r'''() => {
 const P=['display','position','visibility','opacity','color','background-color','background-image','font-size','font-weight','line-height','z-index','border-top-color','border-top-width','border-radius','padding-top','padding-left','margin-top','margin-left','flex-direction','flex-wrap','justify-content','align-items','grid-template-columns','gap','transform','box-shadow','overflow-y','text-align','white-space','order','text-transform','letter-spacing','filter','pointer-events'];
 const out={};
 function path(e){const a=[];while(e&&e!==document.body){let s=e.tagName.toLowerCase();if(e.id){a.unshift(s+'#'+e.id);break;}let i=0,c=e;while((c=c.previousElementSibling)){if(!/^(STYLE|SCRIPT|LINK|META)$/.test(c.tagName))i++;}a.unshift(s+':'+i);e=e.parentElement;}return a.join('>');}
 document.body.querySelectorAll('*').forEach(e=>{if(/^(STYLE|SCRIPT|LINK|META|BR)$/.test(e.tagName))return;
  const cs=getComputedStyle(e);const r=e.getBoundingClientRect();
  out[path(e)]=P.map(p=>cs.getPropertyValue(p)).join('|')+'|R'+[r.x,r.y,r.width,r.height].map(Math.round).join(',');});
 out.__html=document.documentElement.className; out.__body=document.body.className; return out;}'''
SCREENS = ['new', 'orders', 'all', 'cassa', 'menu', 'kitchen', 'pizzaiolo', 'settings']
srv = M.serve(); port = srv.server_address[1]; res = {}
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--disable-gpu'])
    ctx = b.new_context(**M.DEVICES[dev], service_workers='block', locale='it-IT', timezone_id='Europe/Rome')
    s = {'access_token': M.jwt(), 'token_type': 'bearer', 'expires_in': 7200, 'expires_at': int(time.time()) + 7200, 'refresh_token': 'r', 'user': {'id': 'u1', 'email': 'demo@example.com'}}
    ctx.add_init_script('try{localStorage.setItem("sb-jfgizazsjjgzyhqfngnl-auth-token",%s)}catch(e){};Date.now=(()=>{const o=Date.now,b=o();return ()=>1765450000000+(o()-b)})();' % json.dumps(json.dumps(s)))
    p = ctx.new_page(); M.route_all(p); errs = []; p.on('pageerror', lambda e: errs.append(str(e)[:160]))
    p.goto('http://127.0.0.1:%d/index.html' % port, wait_until='load'); p.wait_for_timeout(6000)
    for sc in SCREENS:
        try: p.evaluate('t=>switchTab(t)', sc)
        except Exception as e: errs.append('switch ' + sc + ' ' + str(e)[:80])
        p.wait_for_timeout(2600); res[sc] = p.evaluate(SNAP)
    # cart open + strumenti
    p.evaluate("()=>switchTab('new')"); p.wait_for_timeout(800)
    res['errors'] = errs
json.dump(res, open(out, 'w'))
print('done', dev, len(res), errs[:5])
