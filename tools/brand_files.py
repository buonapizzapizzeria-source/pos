#!/usr/bin/env python3
"""b38.507 · ملفات الهوية لفرع جديد من config/tenant.js: manifest.json و manifest-order.json، ومع --icons كل الأيقونات من اللوجو.
usage: python3 tools/brand_files.py [--check] [--icons] [--color '#b42318']
--check = يقارن بس وما يكتبش (exit 1 لو فيه فرق). الأيقونات ما بتتلمسش من غير --icons."""
import json, os, subprocess, sys
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); A = sys.argv[1:]
JS = "global.window={TemplateConfig:{seed:p=>console.log(JSON.stringify(p))}};require('vm').runInThisContext(require('fs').readFileSync(process.argv[1],'utf8'))"
P = json.loads(subprocess.run(['node', '-e', JS, os.path.join(R, 'config/tenant.js')], capture_output=True, text=True, check=True).stdout.strip().split('\n')[-1])
rs = P.get('restaurant', {}); name = (rs.get('name') or '').strip(); short = (rs.get('shortName') or name).strip()
if not name: sys.exit('config/tenant.js: restaurant.name فاضي')
color = A[A.index('--color') + 1] if '--color' in A else None; bad = []
def put(f, ch):
    p = os.path.join(R, f); old = open(p, encoding='utf8').read(); d = json.loads(old); new = old
    for k, v in ch.items():
        if v and d.get(k) != v: new = new.replace('"%s": %s' % (k, json.dumps(d[k], ensure_ascii=False)), '"%s": %s' % (k, json.dumps(v, ensure_ascii=False)), 1)
    json.loads(new)
    if new != old:
        bad.append(f)
        if '--check' not in A: open(p, 'w', encoding='utf8').write(new)
    print(('= ' if new == old else '≠ ') + f)
put('manifest.json', {'name': name + ' POS', 'short_name': short, 'theme_color': color})
put('manifest-order.json', {'name': name + ' · Ordina', 'short_name': short, 'theme_color': color})
if '--icons' in A and '--check' not in A:
    from PIL import Image
    src = Image.open(os.path.join(R, rs.get('logoUrl') or 'config/brand/logo.png')).convert('RGBA'); bg = src.getpixel((src.width // 2, 3)); bg = bg if bg[3] > 200 else (255, 255, 255, 255)
    def icon(f, n, pad):
        c = Image.new('RGBA', (n, n), bg); k = round(n * (1 - 2 * pad)); s = src.copy(); s.thumbnail((k, k), Image.LANCZOS) if max(s.size) > k else None
        if max(s.size) < k: r = k / max(s.size); s = s.resize((round(s.width * r), round(s.height * r)), Image.LANCZOS)
        c.alpha_composite(s, ((n - s.width) // 2, (n - s.height) // 2)); c.convert('RGB').save(os.path.join(R, f)); print('+ ' + f)
    for f, n, pad in (('icon-192.png', 192, 0), ('icon-512.png', 512, 0), ('icon-maskable-512.png', 512, .1), ('apple-touch-icon.png', 180, 0), ('favicon-32.png', 32, 0)): icon(f, n, pad)
sys.exit(1 if bad and '--check' in A else 0)
