"""b38.141 · تقرير Markdown من نتيجة measure.py. usage: python3 report.py result.json [compare_with.json] > report.md"""
import json, sys
R = json.load(open(sys.argv[1])); B = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else None
def row(*c): return '| ' + ' | '.join(str(x) for x in c) + ' |'
print('## الأرقام (متوسط التشغيلات)\n')
print(row('الجهاز', 'أول رسمة ms', 'الواجهة ظهرت ms', 'الكشف (بعد الستارة) ms', 'DCL ms', 'آخر تغيير ms', 'عناصر اتغيّرت بعد الرسمة', 'عدد التغييرات', 'CLS بعد الظهور', 'كتابات DOM'))
print(row(*['---'] * 10))
for dn, r in R.items():
    t = r['timing_ms']
    print(row(dn, t.get('first-contentful-paint'), t.get('appVisible'), t.get('reveal') or t.get('appVisible'), t.get('dcl'), t.get('stableFrom'), r['elements_changed'], r['element_changes'], r['cls_after_app'], r['writes_after_first_paint']))
if B:
    print('\nمقارنة بـ`%s`:\n' % sys.argv[2])
    print(row('الجهاز', 'تغييرات قبل', 'تغييرات بعد', 'عناصر قبل', 'عناصر بعد')); print(row(*['---'] * 5))
    for dn, r in R.items():
        if dn in B: print(row(dn, B[dn]['element_changes'], r['element_changes'], B[dn]['elements_changed'], r['elements_changed']))
for dn, r in R.items():
    print('\n## %s\n\n### الطبقات المسؤولة (مرتبة بالأسوأ)\n' % dn)
    print('`blame` = عدد تغييرات العناصر الظاهرة في الفريمات اللي الطبقة كتبت قبلها بـ≤40ms (تقدير)، `n` = عدد الكتابات.\n')
    print(row('#', 'الجزء في src/', 'الدالة', 'blame', 'n', 'أكتر عنصر', 'آخر كتابة بعد الرسمة ms')); print(row(*['---'] * 7))
    for i, a in enumerate(r['top_writers'][:15], 1):
        tg = a['targets'][0][0] if a['targets'] else ''
        print(row(i, '`' + a['part'] + '`', a['fn'] if a['fn'] != '?' else '(مجهولة)', a.get('blame', 0), a['n'], '`' + tg[:40] + '`', a['tmax']))
    print('\n### العناصر اللي اتحركت/اتعاد رسمها أكتر\n')
    print(row('العنصر', 'تغييرات', 'ظهر متأخر', 'النوع')); print(row(*['---'] * 4))
    for m in r['top_moved'][:12]:
        print(row('`' + m['el'][:50].replace('|', '/') + '`', m['n'], m['appear'], ', '.join('%s %s' % kv for kv in m['kinds'].items())))
r0 = next(iter(R.values()))
print('\n## المؤقتات الدورية (setInterval) — %d مؤقت\n' % r0['n_intervals'])
print(row('الفترة ms', 'الجزء', 'العدد')); print(row(*['---'] * 3))
for x in r0['intervals']: print(row(x['ms'], '`' + x['part'] + '`', x['count']))
