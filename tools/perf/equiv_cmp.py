import json, sys
A = json.load(open(sys.argv[1])); B = json.load(open(sys.argv[2]))
tot = 0
for sc in A:
    if sc == 'errors': continue
    a, b = A[sc], B[sc]; keys = set(a) | set(b)
    d = [k for k in keys if a.get(k) != b.get(k)]
    tot += len(d)
    print('%-10s elems %5d  diff %4d  onlyA %d onlyB %d' % (sc, len(a), len(d), len(set(a) - set(b)), len(set(b) - set(a))))
    for k in sorted(d)[:int(sys.argv[3]) if len(sys.argv) > 3 else 6]:
        x, y = (a.get(k) or '').split('|'), (b.get(k) or '').split('|')
        print('   ', k[-90:], [(i, x[i] if i < len(x) else None, y[i] if i < len(y) else None) for i in range(max(len(x), len(y))) if (x[i] if i < len(x) else None) != (y[i] if i < len(y) else None)][:4])
print('TOTAL', tot, 'errA', A.get('errors'), 'errB', B.get('errors'))
