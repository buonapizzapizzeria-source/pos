"""b38.141 · قياس ثبات الواجهة عند الفتح (index.html). Measure open-time stability of the POS.
usage: python3 measure.py <repo_dir> <out_json> [--shots DIR] [--runs N]
Serves the repo locally, fakes a saved staff session + empty/synthetic data, and records
timers, DOM writes after first paint (with source line -> src/ part), layout shifts, element moves."""
import json, os, re, sys, threading, time, functools, http.server, socketserver, base64, bisect
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(sys.argv[1]); OUT = sys.argv[2]
SHOTS = sys.argv[sys.argv.index('--shots') + 1] if '--shots' in sys.argv else None
RUNS = int(sys.argv[sys.argv.index('--runs') + 1]) if '--runs' in sys.argv else 1
CPU = float(sys.argv[sys.argv.index('--cpu') + 1]) if '--cpu' in sys.argv else 1
WINDOW = int(sys.argv[sys.argv.index('--window') + 1]) if '--window' in sys.argv else 8000
SUPA_JS = os.environ.get('BP_SUPA_JS') or os.path.join(HERE, 'vendor/package/dist/umd/supabase.js')
if not os.path.exists(SUPA_JS):  # scarica una volta supabase-js (stessa versione della pagina) da npm
    import subprocess; vd = os.path.join(HERE, 'vendor'); os.makedirs(vd, exist_ok=True)
    subprocess.run('npm pack @supabase/supabase-js@2.119.2 >/dev/null 2>&1 && tar xzf supabase-supabase-js-2.119.2.tgz', shell=True, cwd=vd, check=True)
INSTR = open(os.path.join(HERE, 'instrument.js'), encoding='utf8').read()

DEVICES = {
    'phone-portrait': dict(viewport={'width': 390, 'height': 844}, device_scale_factor=3, is_mobile=True, has_touch=True,
                           user_agent='Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'),
    'phone-landscape': dict(viewport={'width': 915, 'height': 412}, device_scale_factor=2.6, is_mobile=True, has_touch=True,
                            user_agent='Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'),
    'tablet-landscape': dict(viewport={'width': 1280, 'height': 800}, device_scale_factor=2, is_mobile=True, has_touch=True,
                             user_agent='Mozilla/5.0 (Linux; Android 13; SM-X200) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'),
}

# ---------- line -> src part map ----------
def part_map():
    man = json.load(open(os.path.join(REPO, 'src/manifest.json'), encoding='utf8'))['parts']
    starts, names, line = [], [], 1
    nl = re.compile(r'\r\n|\r|\n')
    for e in man:
        if e['type'] != 'html':
            line += len(nl.findall(e['open']))
        for f in e['files']:
            body = open(os.path.join(REPO, 'src', f), encoding='utf8', newline='').read()
            starts.append(line); names.append(f); line += len(nl.findall(body))
        if e['type'] != 'html':
            line += len(nl.findall(e.get('tail', '')))
    return starts, names
STARTS, NAMES = part_map()
TIMER_WRAPPERS = ('010-bpperfhead', '022-bppausehidden', '023-bp-fast-timers')  # bpEvery / bpTimerFor / pausa quando nascosta
def part_of(file, ln):
    if not file.startswith('index.html') and file not in ('', 'index.html'):
        return file.split('?')[0]
    i = bisect.bisect_right(STARTS, ln) - 1
    return NAMES[i] if i >= 0 else '?'

# ---------- fake backend ----------
def jwt():
    b = lambda d: base64.urlsafe_b64encode(json.dumps(d).encode()).decode().rstrip('=')
    return b({'alg': 'HS256', 'typ': 'JWT'}) + '.' + b({'sub': 'u1', 'email': 'demo@example.com', 'role': 'authenticated', 'exp': int(time.time()) + 7200}) + '.sig'
CATS = {'Pizze Classiche': ['Margherita', 'Marinara', 'Diavola', 'Capricciosa', 'Quattro Formaggi', 'Prosciutto', 'Wurstel', 'Tonno', 'Funghi', 'Vegetariana'],
        'Pizze Speciali': ['Miami Beach', 'Bufalina', 'Speck e Brie', 'Patatosa', 'Zola'], 'Panini': ['Kebab', 'Hamburger', 'Piadina Cotto'],
        'Fritti': ['Patatine Fritte', 'Crocchette'], 'Bevande': ['Coca Cola', 'Acqua', 'Birra'], 'Dolci': ['Tiramisù']}
MENU = []; i = 1
for c, ns in CATS.items():
    for n in ns:
        MENU.append({'id': i, 'name': n, 'category': c, 'price_normal': 5 + (i % 6), 'price_maxi': 12 + (i % 6), 'description': 'Pomodoro, Mozzarella', 'active': True, 'img': None}); i += 1

def route_all(page):
    def handle(route):
        u = route.request.url
        if 'cdn.jsdelivr.net/npm/@supabase' in u:
            return route.fulfill(path=SUPA_JS, content_type='application/javascript')
        if '127.0.0.1' in u or 'localhost' in u:
            return route.continue_()
        if 'supabase.co' in u:
            if '/auth/v1/health' in u:
                return route.fulfill(json={'ok': True})
            if '/auth/v1/user' in u:
                return route.fulfill(json={'id': 'u1', 'email': 'demo@example.com', 'aud': 'authenticated', 'role': 'authenticated'})
            if '/rest/v1/menu' in u:
                return route.fulfill(json=MENU)
            if '/rest/v1/staff_profiles' in u:
                return route.fulfill(json=[{'role': 'manager'}])
            if '/rest/v1/rpc/' in u:
                return route.fulfill(json=None)
            if '/rest/v1/' in u:
                return route.fulfill(json=[])
            if '/storage/' in u or '/functions/' in u:
                return route.fulfill(status=404, body='')
            return route.abort()
        return route.abort()  # fonts / other CDNs: not reachable in the field either when offline-ish
    page.route('**/*', handle)

class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()

def serve():
    h = functools.partial(Q, directory=REPO)
    s = socketserver.ThreadingTCPServer(('127.0.0.1', 0), h); s.daemon_threads = True
    threading.Thread(target=s.serve_forever, daemon=True).start(); return s

def run_one(pw, port, name, dev, run_idx):
    b = pw.chromium.launch(args=['--disable-gpu'])
    ctx = b.new_context(**dev, service_workers='block', locale='it-IT', timezone_id='Europe/Rome')
    tok = jwt(); exp = int(time.time()) + 7200
    sess = {'access_token': tok, 'token_type': 'bearer', 'expires_in': 7200, 'expires_at': exp, 'refresh_token': 'r',
            'user': {'id': 'u1', 'email': 'demo@example.com', 'aud': 'authenticated', 'role': 'authenticated'}}
    ctx.add_init_script('try{localStorage.setItem("sb-jfgizazsjjgzyhqfngnl-auth-token",%s);localStorage.setItem("bp_role_demo@example.com","manager");}catch(e){}window.__BPM_WINDOW=%d;' % (json.dumps(json.dumps(sess)), WINDOW))
    if os.environ.get('BP_LS'):  # extra localStorage, es. BP_LS='{"bp_curtain":"0"}'
        ctx.add_init_script('try{var o=%s;for(var k in o)localStorage.setItem(k,o[k])}catch(e){}' % os.environ['BP_LS'])
    ctx.add_init_script(INSTR)
    page = ctx.new_page(); route_all(page)
    if CPU > 1:
        cdp = ctx.new_cdp_session(page); cdp.send('Emulation.setCPUThrottlingRate', {'rate': CPU})
    errs = []; page.on('pageerror', lambda e: errs.append(str(e)[:200]))
    t = time.time(); shots = []
    page.goto('http://127.0.0.1:%d/index.html' % port, wait_until='commit')
    if SHOTS and run_idx == 0:
        os.makedirs(SHOTS, exist_ok=True)
        for ms in (150, 400, 800, 1200, 1800, 2500, 3500, 5000):
            dt = ms / 1000 - (time.time() - t)
            if dt > 0: time.sleep(dt)
            p = os.path.join(SHOTS, '%s-%05d.jpg' % (name, ms))
            try: page.screenshot(path=p, type='jpeg', quality=55); shots.append(p)
            except Exception as e: pass
    page.wait_for_function('window.__bpm && window.__bpm.geoDone', timeout=60000)
    data = page.evaluate('window.__bpm')
    b.close()
    data['errors'] = errs; return data

def summarize(runs):
    d0 = runs[0]
    agg = {}
    for d in runs:
        for w in d['writes']:
            p = part_of(w['file'], w['line'])
            k = (p, w['fn'])
            a = agg.setdefault(k, {'part': p, 'fn': w['fn'], 'n': 0, 'kinds': {}, 'targets': {}, 'lines': {}, 'tmax': 0})
            a['n'] += 1; a['kinds'][w['k']] = a['kinds'].get(w['k'], 0) + 1
            a['targets'][w['d']] = a['targets'].get(w['d'], 0) + 1; a['lines'][w['line']] = 1; a['tmax'] = max(a['tmax'], w['t'] - d['firstPaintAt'])
    # blame: writes that land right before a frame where visible elements changed
    for d in runs:
        cf = d['geo'].get('cf') or []; ts = [c[0] for c in cf]
        for w in d['writes']:
            j = bisect.bisect_left(ts, w['t'])
            if j < len(ts) and ts[j] - w['t'] <= 40:
                a = agg[(part_of(w['file'], w['line']), w['fn'])]; a['blame'] = a.get('blame', 0) + cf[j][1]
    for a in agg.values(): a['blame'] = round(a.get('blame', 0) / len(runs), 1)
    top = sorted(agg.values(), key=lambda a: (-a['blame'], -a['n']))
    for a in top:
        a['n'] = round(a['n'] / len(runs), 1)
        a['targets'] = sorted(a['targets'].items(), key=lambda x: -x[1])[:5]
        a['lines'] = sorted(a['lines'])[:3]
    moves = {}
    for d in runs:
        for k, m in d['geo']['moves'].items():
            x = moves.setdefault(k, {'el': k, 'n': 0, 'appear': 0, 'kinds': {}, 'ts': m['ts'][:8]})
            x['n'] += m['n']; x['appear'] += m['appear']
            for kk, v in (m.get('kinds') or {}).items(): x['kinds'][kk] = x['kinds'].get(kk, 0) + v
    mv = sorted(moves.values(), key=lambda m: -(m['n'] + m['appear']))
    for m in mv: m['n'] = round(m['n'] / len(runs), 1); m['appear'] = round(m['appear'] / len(runs), 1)
    timers = {}
    for tm in d0['timers']:
        fr = [part_of(f['file'], f['line']) for f in (tm.get('stack') or [])] or [part_of(tm['file'], tm['line'])]
        p = next((x for x in fr if not any(w in x for w in TIMER_WRAPPERS)), fr[-1]); k = (p, tm['ms'])
        timers[k] = timers.get(k, 0) + 1
    tl = sorted([{'part': k[0], 'ms': k[1], 'count': v} for k, v in timers.items()], key=lambda x: (x['ms'] if x['ms'] else 1e9))
    cls = [sum(s['v'] for s in d['shifts']) for d in runs]
    cls_after = [sum(s['v'] for s in d['shifts'] if s['t'] >= (d['appVisibleAt'] or 0)) for d in runs]
    shift_src = {}
    for d in runs:
        for s in d['shifts']:
            for n in s['src']: shift_src[n] = shift_src.get(n, 0) + s['v']
    return {
        'timing_ms': {k: round(sum((d['marks'].get(k) or 0) for d in runs) / len(runs)) for k in ('first-paint', 'first-contentful-paint', 'dcl', 'load')} |
                     {'appVisible': round(sum(d['appVisibleAt'] or 0 for d in runs) / len(runs)), 'reveal': round(sum(d.get('revealAt') or 0 for d in runs) / len(runs)), 'stableFrom': None},
        'cls_total': round(sum(cls) / len(cls), 4), 'cls_after_app': round(sum(cls_after) / len(cls_after), 4),
        'shift_sources': sorted(shift_src.items(), key=lambda x: -x[1])[:12],
        'writes_after_first_paint': round(sum(len(d['writes']) for d in runs) / len(runs)),
        'elements_changed': sum(1 for m in mv if m['n'] > 0), 'element_changes': round(sum(m['n'] for m in mv), 1),
        'elements_appeared_late': sum(1 for m in mv if m['appear'] > 0),
        'top_writers': top[:40], 'top_moved': mv[:40], 'intervals': tl, 'n_intervals': len(d0['timers']),
        'errors': d0['errors'][:10], 'frames': d0['geo']['frames'],
    }

def stable_from(d):
    last = 0
    for m in d['geo']['moves'].values():
        if m['ts']: last = max(last, max(m['ts']))
    return last

if __name__ == '__main__':
    srv = serve(); port = srv.server_address[1]; res = {}
    only = [a.split('=', 1)[1] for a in sys.argv if a.startswith('--only=')]
    with sync_playwright() as pw:
        for name, dev in DEVICES.items():
            if only and name not in only[0].split(','): continue
            runs = [run_one(pw, port, name, dev, i) for i in range(RUNS)]
            s = summarize(runs); s['timing_ms']['stableFrom'] = round(sum(stable_from(d) for d in runs) / len(runs))
            res[name] = s
            print(name, json.dumps(s['timing_ms']), 'cls', s['cls_total'], 'writes', s['writes_after_first_paint'], 'changed', s['elements_changed'], 'changes', s['element_changes'], flush=True)
    json.dump(res, open(OUT, 'w'), ensure_ascii=False, indent=1)
    srv.shutdown()
