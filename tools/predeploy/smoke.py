"""b38.147 · خطوة 6: فحص تشغيل في متصفح حقيقي (Chromium/Playwright) قبل الدمج.
usage: python3 tools/predeploy/smoke.py [repo_dir]   (exit 1 لو فيه فشل)
جلسة موظف وهمية + بيانات وهمية (نفس tools/perf/measure.py)، من غير أي اتصال بقاعدة المحل."""
import sys, os, json, time
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'perf')); sys.argv = [sys.argv[0], REPO, '/dev/null']
import measure as M
from playwright.sync_api import sync_playwright
FAIL, WARN = [], []
def fail(m): FAIL.append(m); print('  ✗ ' + m)
def warn(m): WARN.append(m); print('  ! ' + m)
def ok(m): print('  ✓ ' + m)
# أخطاء متوقعة في بيئة الاختبار (مفيش نت/خطوط/إشعارات)، مش من الكود
NOISE = ('ERR_FAILED', 'net::', 'Failed to fetch', 'NetworkError', 'Load failed', 'ServiceWorker', 'Notification', 'AbortError')
HOOKS = ['switchTab', 'renderCart', 'bpAddSaveLayer', 'bpAddPrintReceiptLayer', 'bpAddDirectEnterLayer', 'bpAddKnownIngLayer',
         'bpAddOrdersFilter', 'bpAddStatusLayer', 'bpAddTabLayer', 'bpOnShowApp', 'bpW', 'BPAR', 'UIEngine', 'TemplateConfig']
srv = M.serve(); port = srv.server_address[1]
def session(ctx, role='manager'):
    s = {'access_token': M.jwt(), 'token_type': 'bearer', 'expires_in': 7200, 'expires_at': int(time.time()) + 7200, 'refresh_token': 'r', 'user': {'id': 'u1', 'email': 'demo@example.com'}}
    ctx.add_init_script('try{localStorage.setItem("sb-jfgizazsjjgzyhqfngnl-auth-token",%s);localStorage.setItem("bp_role_demo@example.com",%s)}catch(e){}' % (json.dumps(json.dumps(s)), json.dumps(role)))
def open_page(b, dev, url='index.html', sess=True, ls=None, wait=5000):
    ctx = b.new_context(**M.DEVICES[dev], service_workers='block', locale='it-IT')
    if sess: session(ctx)
    if ls: ctx.add_init_script('try{var o=%s;for(var k in o)localStorage.setItem(k,o[k])}catch(e){}' % json.dumps(ls))
    p = ctx.new_page(); M.route_all(p); errs = []
    p.on('pageerror', lambda e: errs.append(str(e).split('\n')[0][:160]))
    p.goto('http://127.0.0.1:%d/%s' % (port, url), wait_until='load'); p.wait_for_timeout(wait)
    return ctx, p, errs
def real(errs): return [e for e in errs if not any(n in e for n in NOISE)]
def report_errs(name, errs):
    r = real(errs)
    (ok if not r else fail)('%s: من غير أخطاء JS' % name if not r else '%s: %d خطأ JS: %s' % (name, len(r), ' | '.join(sorted(set(r))[:3])))

with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--disable-gpu'])
    print('[1] الكاشير بجلسة مدير، كل الأجهزة')
    for dev in ('phone-portrait', 'phone-landscape', 'tablet-landscape'):
        ctx, p, errs = open_page(b, dev)
        st = p.evaluate('''(H)=>({app:!document.getElementById('app').classList.contains('hidden'), c:window.__bpCurtain||null,
            cur:document.documentElement.classList.contains('bp-curtain'), vp:(document.querySelector('meta[name=viewport]')||{}).content||'',
            miss:H.filter(function(k){return typeof window[k]==='undefined'}),
            tabs:[].slice.call(document.querySelectorAll('.tabs [data-tab]')).filter(function(b){return !b.classList.contains('hidden')}).map(function(b){return b.getAttribute('data-tab')})})''', HOOKS)
        (ok if st['app'] else fail)('%s: الواجهة ظاهرة' % dev if st['app'] else '%s: الواجهة (#app) مش ظاهرة بعد 5 ث' % dev)
        if st['cur']: fail('%s: الستارة لسه موجودة بعد 5 ث' % dev)
        elif (st['c'] or {}).get('why') == 'max': warn('%s: الستارة اتشالت بالمهلة مش بالهدوء' % dev)
        if 'viewport-fit=cover' not in st['vp']: fail('%s: viewport-fit=cover مش موجود (safe-area بتاع الآيفون)' % dev)
        (ok if not st['miss'] else fail)('%s: hooks موجودة' % dev if not st['miss'] else '%s: hooks ناقصة: %s' % (dev, ', '.join(st['miss'])))
        if dev == 'phone-portrait':
            n = p.evaluate('''()=>new Promise(function(r){var c=0,mo=new MutationObserver(function(l){c+=l.length});
                mo.observe(document.documentElement,{subtree:true,childList:true,attributes:true,characterData:true});setTimeout(function(){mo.disconnect();r(c)},10000)})''')
            (ok if n <= 20 else warn if n <= 150 else fail)('السكون 10 ث: %d تغيير في الصفحة (الحد 20)' % n)
            if len(st['tabs']) < 4: fail('تابات المدير قليلة: %s' % st['tabs'])
            for t in st['tabs']:
                n0 = len(errs)
                try: p.evaluate('t=>switchTab(t)', t); p.wait_for_timeout(700)
                except Exception as e: errs.append('switchTab(%s): %s' % (t, str(e)[:100]))
                if real(errs[n0:]): fail('التاب %s: أخطاء: %s' % (t, real(errs[n0:])[0]))
            ok('التنقل في %d تاب: %s' % (len(st['tabs']), ','.join(st['tabs'])))
        report_errs(dev, errs); ctx.close()

    print('\n[2] من غير جلسة / كاشير / إعدادات')
    ctx, p, errs = open_page(b, 'phone-portrait', sess=False)
    lg = p.evaluate('!document.getElementById("loginScreen").classList.contains("hidden")')
    (ok if lg else fail)('شاشة الدخول ظاهرة من غير جلسة' if lg else 'شاشة الدخول مش ظاهرة من غير جلسة'); report_errs('دخول', errs); ctx.close()
    for name, ls in (('ليلي + عربي', {'bp_dark_mode': '1', 'bp_lang': 'ar'}), ('سلة كلاسيك + رجوع كل المفاتيح', {'bp_cartpro': '0', 'bp_curtain': '0', 'bp_css_early': '0', 'bp_wguard': '0', 'bp_early_ui': '0', 'bp_curtain_strict': '1'})):
        ctx, p, errs = open_page(b, 'phone-portrait', ls=ls)
        a = p.evaluate('!document.getElementById("app").classList.contains("hidden")')
        if not a: fail('%s: الواجهة مش ظاهرة' % name)
        report_errs(name, errs); ctx.close()

    print('\n[3] صفحات الزبون')
    for url in ('order.html', 'track.html?t=demo', 'register.html', 'rate.html?t=demo', 'sala.html'):
        if not os.path.exists(os.path.join(REPO, url.split('?')[0])): continue
        ctx, p, errs = open_page(b, 'phone-portrait', url=url, sess=False, wait=3500)
        txt = p.evaluate('(document.body&&document.body.innerText||"").trim().length')
        if txt < 20: fail('%s: الصفحة فاضية' % url)
        report_errs(url, errs); ctx.close()
    b.close()
print('\nالنتيجة: %d فشل · %d تحذير' % (len(FAIL), len(WARN)))
sys.exit(1 if FAIL else 0)
