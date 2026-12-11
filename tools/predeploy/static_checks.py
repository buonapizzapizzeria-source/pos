"""b38.147 · خطوة 6: فحص ثابت قبل الدمج (ثواني، من غير متصفح).
usage: python3 tools/predeploy/static_checks.py [--base origin/main] [--allow-removal]
بيقارن الفرع بـbase ويفشل (exit 1) لو قاعدة من قواعد المشروع اتكسرت. التحذيرات بتتطبع بس."""
import re, subprocess, sys, os, json, base64
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BASE = sys.argv[sys.argv.index('--base') + 1] if '--base' in sys.argv else 'origin/main'
ALLOW_REMOVAL = '--allow-removal' in sys.argv or os.environ.get('BP_ALLOW_REMOVAL') == '1'
FAIL, WARN = [], []
def sh(*a): return subprocess.run(a, cwd=ROOT, capture_output=True, text=True).stdout
def at_base(path):
    r = subprocess.run(['git', 'show', '%s:%s' % (BASE, path)], cwd=ROOT, capture_output=True)
    return r.stdout.decode('utf8', 'replace') if r.returncode == 0 else None
def cur(path):
    p = os.path.join(ROOT, path); return open(p, encoding='utf8', errors='replace').read() if os.path.exists(p) else None
def fail(m): FAIL.append(m); print('  ✗ ' + m)
def warn(m): WARN.append(m); print('  ! ' + m)
def ok(m): print('  ✓ ' + m)

mb = sh('git', 'merge-base', BASE, 'HEAD').strip() or BASE
changed = [l for l in sh('git', 'diff', '--name-only', mb, 'HEAD').splitlines() if l]
DOCS = re.compile(r'(^|/)[^/]*\.md$|^docs/|^tools/|^\.github/|^sql/|^supabase/|^claude/|^\.git(ignore|attributes)$')
code = [f for f in changed if not DOCS.search(f)]
print('base %s (merge-base %s) · ملفات متغيّرة %d · منهم كود/واجهة %d' % (BASE, mb[:7], len(changed), len(code)))

# 1) الكاش في sw.js وsw-order.js
print('\n[1] رقم الكاش')
def ver(txt, rx):
    m = re.search(rx, txt or ''); return int(m.group(1)) if m else None
c_now, c_old = ver(cur('sw.js'), r"const CACHE = 'bp-pos-v(\d+)'"), ver(at_base('sw.js'), r"const CACHE = 'bp-pos-v(\d+)'")
o_now, o_old = ver(cur('sw-order.js'), r"var V='bp-order-v(\d+)'"), ver(at_base('sw-order.js'), r"var V='bp-order-v(\d+)'")
if code:
    (ok if c_now and c_old and c_now > c_old else fail)('sw.js bp-pos-v%s (main v%s)%s' % (c_now, c_old, '' if c_now and c_old and c_now > c_old else ' — لازم يزيد مع أي تعديل في الكود/الواجهة'))
    (ok if o_now and o_old and o_now > o_old else fail)('sw-order.js bp-order-v%s (main v%s)%s' % (o_now, o_old, '' if o_now and o_old and o_now > o_old else ' — لازم يزيد مع أي تعديل في الكود/الواجهة'))
else:
    ok('توثيق/أدوات بس: مفيش داعي لكاش جديد')

# 2) رقم البيلد متطابق
print('\n[2] رقم البيلد')
b1 = re.search(r'BP_BUILD="[^"]*-(b[\d.]+[a-z]?)"', cur('src/js/001-script.js') or '')
b2 = re.search(r'POS Pro v\d+ · (b[\d.]+[a-z]?)', cur('src/html/028-html.html') or '')
b3 = re.search(r'<!-- BUILD: \S+-(b[\d.]+[a-z]?) ', cur('src/html/000-html.html') or '')
bs = [x.group(1) if x else None for x in (b1, b2, b3)]
(ok if len(set(bs)) == 1 and bs[0] else fail)('BP_BUILD=%s · العنوان=%s · تعليق BUILD=%s' % tuple(bs))
BUILD = bs[0]
if code:
    ob = re.search(r'BP_BUILD="[^"]*-(b[\d.]+[a-z]?)"', at_base('src/js/001-script.js') or '')
    if ob and ob.group(1) == BUILD: fail('رقم البيلد %s زي main: زوّده مع التعديل' % BUILD)

# 3) STATE.md / DECISIONS.md
print('\n[3] STATE.md وDECISIONS.md')
st = cur('STATE.md') or ''
row_b = next((l for l in st.splitlines() if l.startswith('| البيلد')), '')
row_c = next((l for l in st.splitlines() if l.startswith('| الكاش')), '')
(ok if BUILD and BUILD in row_b else fail)('صف البيلد في STATE.md %s' % ('فيه ' + str(BUILD) if BUILD and BUILD in row_b else 'مش فيه ' + str(BUILD)))
okc = ('bp-pos-v%s' % c_now) in row_c and ('bp-order-v%s' % o_now) in row_c
(ok if okc else fail)('صف الكاش في STATE.md = v%s/v%s' % (c_now, o_now) if okc else 'صف الكاش في STATE.md مش مطابق لـsw.js (v%s) وsw-order.js (v%s)' % (c_now, o_now))
if code and 'DECISIONS.md' not in changed: warn('DECISIONS.md ما اتغيّرش مع تعديل كود')
if code and 'STATE.md' not in changed: fail('STATE.md ما اتحدّثش مع تعديل كود')

# 4) أسرار وأرقام تليفونات في السطور الجديدة بس
print('\n[4] أسرار وأرقام في السطور المضافة')
SECRET = [(r'-----BEGIN [A-Z ]*PRIVATE KEY-----', 'مفتاح خاص'), (r'\bsk_(live|test)_[0-9A-Za-z]{16,}', 'مفتاح Stripe'),
          (r'\bsk-[A-Za-z0-9_-]{32,}', 'مفتاح API (sk-)'), (r'\bAIza[0-9A-Za-z_-]{35}\b', 'مفتاح Google API'),
          (r'\bgh[pousr]_[A-Za-z0-9]{30,}', 'توكن GitHub'), (r'\bxox[abprs]-[A-Za-z0-9-]{10,}', 'توكن Slack'),
          (r'service_role["\']?\s*[:=]\s*["\']ey', 'مفتاح service_role'), (r'SUPABASE_SERVICE_ROLE_KEY\s*=\s*\S{20,}', 'مفتاح service_role')]
PHONE = re.compile(r'(?<![\w/.#-])(?:\+39[\s.-]?)?3\d{2}[\s.-]?\d{3}[\s.-]?\d{3,4}(?![\w.])')
JWT = re.compile(r'eyJ[\w-]{8,}\.(eyJ[\w-]{8,})\.[\w-]{8,}')
diff = sh('git', 'diff', '-U0', '--no-color', mb, 'HEAD', '--', '.', ':(exclude)images.js', ':(exclude)img/*', ':(exclude)index.html')
hits = 0; fn = None
for line in diff.splitlines():
    if line.startswith('+++ '): fn = line[6:]; continue
    if not line.startswith('+') or line.startswith('+++') or len(line) > 3000 or 'data:image' in line: continue
    s = line[1:]
    for rx, what in SECRET:
        if re.search(rx, s): fail('%s في %s: %s' % (what, fn, s.strip()[:80])); hits += 1
    for m in JWT.finditer(s):
        try:
            p = json.loads(base64.urlsafe_b64decode(m.group(1) + '=' * (-len(m.group(1)) % 4)))
            if p.get('role') == 'service_role': fail('JWT بصلاحية service_role في %s' % fn); hits += 1
        except Exception: pass
    for m in PHONE.finditer(s):
        d = re.sub(r'\D', '', m.group(0))[-10:]
        if len(set(d[3:])) <= 1 or '1234567' in d or '7654321' in d: continue  # أمثلة: 3330000000، 333 1234567
        if re.search(r'\bd="|viewBox|<path|points="|matrix\(', s): continue  # أرقام رسومات SVG
        fail('رقم شكله تليفون في %s: %s' % (fn, m.group(0))); hits += 1
if not hits: ok('مفيش أسرار ولا أرقام تليفونات في %d ملف متغيّر' % len(changed))

# 5) الطبقات والـhooks ما اتشالتش
print('\n[5] الطبقات والـhooks')
def ids(h): return set(re.findall(r'<(?:script|style)\b[^>]*\bid="([^"]+)"', h or ''))
def layers(h): return len(re.findall(r'\bbpAdd\w+(?:Layer|Filter)\(', h or ''))
H, HB = cur('index.html'), at_base('index.html')
REQ = ['bpAddSaveLayer', 'bpAddPrintReceiptLayer', 'bpAddDirectEnterLayer', 'bpAddKnownIngLayer', 'bpAddOrdersFilter', 'bpAddStatusLayer',
       'bpAddTabLayer', 'bpAddSpokenLayer', 'bpAddArProcessLayer', 'bpAddArParseLayer', 'bpAddExtractLayer', 'bpCartBefore', 'bpCartAfter',
       'bpOnShowApp', 'bpOrderListAfter', 'bpLoadOrdersAfter', 'bpLoadMenuAfter', 'TemplateConfig', 'bp35KDS', 'bpPZ', 'p64Bar', 'bpLegacyPrint']
miss = [t for t in REQ if t not in (H or '')]
(ok if not miss else fail)('hooks أساسية موجودة (%d)' % len(REQ) if not miss else 'hooks ناقصة: ' + ', '.join(miss))
if HB:
    gone = sorted(ids(HB) - ids(H)); nl, ol = layers(H), layers(HB)
    if gone: (warn if ALLOW_REMOVAL else fail)('بلوكات script/style اتشالت: %s%s' % (', '.join(gone[:12]), ' (مسموح بالـlabel)' if ALLOW_REMOVAL else ' — لو مقصود: label allow-layer-removal'))
    else: ok('كل بلوكات script/style بتاعة main موجودة (%d)' % len(ids(HB)))
    (ok if nl >= ol else (warn if ALLOW_REMOVAL else fail))('تسجيلات bpAdd*Layer: %d (main %d)' % (nl, ol))

# 6) iPhone safe-area
print('\n[6] safe-area بتاع الآيفون')
sa_bad = False
for f in ('index.html', 'order.html', 'track.html', 'register.html', 'rate.html'):
    a, b = cur(f), at_base(f)
    if a is None: continue
    def vpc(h):
        m = re.search(r'<meta[^>]*name="viewport"[^>]*>', h or ''); return m.group(0) if m else ''
    if 'viewport-fit=cover' in vpc(b) and 'viewport-fit=cover' not in vpc(a): fail('%s: viewport-fit=cover اتشال' % f); sa_bad = True
    na, nb = a.count('safe-area-inset'), (b or '').count('safe-area-inset')
    if b and na < nb: (warn if ALLOW_REMOVAL else fail)('%s: safe-area-inset قلّ %d ← %d' % (f, nb, na)); sa_bad = True
if not sa_bad: ok('viewport-fit وsafe-area-inset مش أقل من main')

# 7) ملفات الكاش موجودة
print('\n[7] ملفات precache')
lst = re.search(r'const ASSETS = \[(.*?)\];', cur('sw.js') or '', re.S)
lst2 = re.search(r'SHELL=\[(.*?)\]', cur('sw-order.js') or '', re.S)
bad = []
for blk in (lst, lst2):
    for u in re.findall(r"'([^']+)'", blk.group(1) if blk else ''):
        u = u.split('?')[0]
        if u in ('./', '') or u.startswith('http'): continue
        if not os.path.exists(os.path.join(ROOT, u)): bad.append(u)
(ok if not bad else fail)('كل ملفات ASSETS/SHELL موجودة' if not bad else 'ملفات في الكاش مش موجودة: ' + ', '.join(bad))

# 8) حجم index.html
if HB and H:
    d = len(H.encode()) - len(HB.encode())
    if d > 300_000: warn('index.html كبر %d KB' % (d // 1024))

print('\nالنتيجة: %d فشل · %d تحذير' % (len(FAIL), len(WARN)))
sys.exit(1 if FAIL else 0)
