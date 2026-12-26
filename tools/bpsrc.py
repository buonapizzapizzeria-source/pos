#!/usr/bin/env python3
"""Buona Pizza POS: index.html <-> src/ (parti piccole).
  python3 tools/bpsrc.py split    # index.html -> src/ + src/manifest.json (una volta, o dopo modifiche a mano a index.html)
  python3 tools/bpsrc.py build    # src/ -> index.html (identico byte per byte a quello che e' stato diviso)
 python3 tools/bpsrc.py resplit # dopo aver modificato index.html a mano: riporta le modifiche in src/
  python3 tools/bpsrc.py chunk    # spezza i file grandi per sezione
  python3 tools/bpsrc.py check    # esce con errore se index.html != build(src)
Le parti sono file di testo: si leggono e si modificano singolarmente. L'ordine e le etichette stanno in src/manifest.json."""
import json, os, re, sys, hashlib, difflib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cssfast
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src'); IDX = os.path.join(ROOT, 'index.html'); MAN = os.path.join(SRC, 'manifest.json')

def rd(p):
    with open(p, 'r', encoding='utf8', newline='') as f: return f.read()
def wr(p, s):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf8', newline='') as f: f.write(s)

def tokenize(h):
    """Segmenti top-level come li vede il browser: html, <script>, <style> (i commenti <!-- --> sono saltati)."""
    segs = []; i = 0; n = len(h); last = 0
    while i < n:
        j = h.find('<', i)
        if j < 0: break
        if h.startswith('<!--', j):
            k = h.find('-->', j + 4); i = n if k < 0 else k + 3; continue
        m = re.match(r'<(script|style)\b[^>]*>', h[j:j + 4000], re.I)
        if not m: i = j + 1; continue
        tag = m.group(1).lower(); open_end = j + m.end()
        close = re.compile(r'</' + tag + r'\s*>', re.I).search(h, open_end)
        if not close: i = j + 1; continue
        if j > last: segs.append(('html', '', h[last:j]))
        segs.append((tag, h[j:open_end], h[open_end:close.start()]))
        last = close.start(); i = close.start()
        # la chiusura </script> fa parte del segmento html successivo
    if last < n: segs.append(('html', '', h[last:]))
    return segs


def merge_segs(segs):
    """La chiusura </script>/</style> (+ spazi) resta nella voce precedente (tail); il resto dell'html e' una parte a se'."""
    out = []
    for t, op, body in segs:
        if t == 'html' and out and out[-1][0] != 'html' and not out[-1][3]:
            m = re.match(r'</(?:script|style)\s*>\s*', body, re.I)
            if m:
                out[-1] = (out[-1][0], out[-1][1], out[-1][2], m.group(0))
                if body[m.end():]: out.append(('html', '', body[m.end():], ''))
                continue
        out.append((t, op, body, ''))
    return out

def slug(s):
    s = re.sub(r'[^a-zA-Z0-9]+', '-', s).strip('-').lower()
    return s[:40] or 'x'

def do_split(h=None):
    h = rd(IDX) if h is None else h
    segs = tokenize(h); entries = []
    old = {}
    if os.path.exists(MAN):
        for e in json.load(open(MAN, encoding='utf8'))['parts']: old.setdefault((e['type'], e.get('open', '')), []).append(e)
    os.makedirs(SRC, exist_ok=True)
    for f in os.listdir(SRC):
        p = os.path.join(SRC, f)
        if os.path.isdir(p):
            for g in os.listdir(p): os.remove(os.path.join(p, g))
    merged = merge_segs(segs)
    for idx, (t, op, body, tail) in enumerate(merged):
        ext = {'html': 'html', 'script': 'js', 'style': 'css'}[t]
        idm = re.search(r'\bid="([^"]+)"', op)
        name = '%03d-%s' % (idx, slug(idm.group(1) if idm else (t if t != 'html' else 'html')))
        d = {'html': 'html', 'script': 'js', 'style': 'css'}[t]
        rel = '%s/%s.%s' % (d, name, ext)
        wr(os.path.join(SRC, rel), body)
        e = {'type': t, 'files': [rel]}
        if op: e['open'] = op
        if tail: e['tail'] = tail
        entries.append(e)
    wr(MAN, json.dumps({'note': 'Ordine di assemblaggio di index.html. Modifica le parti, poi: python3 tools/bpsrc.py build', 'parts': entries}, ensure_ascii=False, indent=1) + '\n')
    return h

def do_build():
    man = json.load(open(MAN, encoding='utf8'))['parts']; out = []
    for e in man:
        body = ''.join(rd(os.path.join(SRC, f)) for f in e['files'])
        if e['type'] == 'html': out.append(body)
        else: out.append(e['open'] + body + e.get('tail', ''))
    # b38.571: selettori «:is(a,b)» finali resi veloci solo nel file costruito (tools/cssfast.py): stesso risultato
    return cssfast.html(''.join(out))[0]


def version_json():
    """version.json = la build di src/js/001-script.js (l'app la confronta per aggiornarsi)."""
    m = re.search(r'BP_BUILD="([^"]+)"', rd(os.path.join(SRC, 'js', '001-script.js')))
    return json.dumps({'b': m.group(1)}) + '\n'

def sw_js():
    """sw.js porta la build: la pagina si apre dalla copia salvata, quindi ogni build deve cambiare sw.js."""
    b = json.loads(version_json())['b']
    return re.sub(r"const BUILD = '[^']*';", lambda m: "const BUILD = '%s';" % b, rd(os.path.join(ROOT, 'sw.js')))

def lines_of(t): return t.splitlines(True)

def do_chunk(target=40000, minsize=60000):
    """Spezza i file grandi (> minsize) in pezzi ~target byte, solo a inizio riga che comincia con un titolo di sezione (/* ===). Il risultato ricostruito resta identico."""
    man = json.load(open(MAN, encoding='utf8')); n = 0
    for e in man['parts']:
        if e['type'] != 'script' or len(e['files']) != 1: continue
        rel = e['files'][0]; body = rd(os.path.join(SRC, rel))
        if len(body) < minsize: continue
        ls = lines_of(body); cuts = [0]; acc = 0
        for i, l in enumerate(ls):
            if acc >= target and i - cuts[-1] > 30 and (re.match(r'/\*\s*={3,}', l) or (acc >= target * 1.6 and re.match(r'(\(function|function\s|window\.\w+\s*=|try\{\(function|/\*\s*(v|b|bp)[\w.-]+)', l))): cuts.append(i); acc = 0
            acc += len(l)
        if len(cuts) < 2: continue
        base = os.path.splitext(os.path.basename(rel))[0]; files = []
        os.remove(os.path.join(SRC, rel))
        for k, c in enumerate(cuts):
            end = cuts[k + 1] if k + 1 < len(cuts) else len(ls)
            piece = ''.join(ls[c:end])
            m = re.match(r'/\*\s*=+\s*(.*)', ls[c]); title = slug(re.sub(r'=+.*$', '', m.group(1))) if m else (slug(ls[c][:40]) or 'parte')
            r = 'js/%s.%02d-%s.js' % (base, k + 1, title)
            wr(os.path.join(SRC, r), piece); files.append(r)
        e['files'] = files; n += 1
    wr(MAN, json.dumps(man, ensure_ascii=False, indent=1) + '\n'); return n

def do_resplit():
    """index.html modificato a mano -> riporta le modifiche nelle parti di src/ (stessa struttura di script/style). Se la struttura cambia: errore."""
    print('resplit non e\' piu\' disponibile: index.html e\' costruito e ottimizzato. Modificare src/ e poi build.'); return False
    h = rd(IDX); segs = tokenize(h); man = json.load(open(MAN, encoding='utf8')); parts = man['parts']
    merged = merge_segs(segs)
    if len(merged) != len(parts) or any((a[0], a[1], a[3]) != (b['type'], b.get('open', ''), b.get('tail', '')) for a, b in zip(merged, parts)):
        print('La struttura (numero/ordine di <script>, <style>, html) e\' cambiata: serve split completo (python3 tools/bpsrc.py split).'); return False
    changed = 0
    for (t, op, body, tail), e in zip(merged, parts):
        files = e['files']; old = [rd(os.path.join(SRC, f)) for f in files]
        if ''.join(old) == body: continue
        if len(files) == 1: wr(os.path.join(SRC, files[0]), body); changed += 1; continue
        # file in piu' pezzi: mappa le modifiche per riga sul pezzo che contiene l'inizio della modifica
        ol = lines_of(''.join(old)); nl = lines_of(body); bounds = []; pos = 0
        for o in old: c = len(lines_of(o)); bounds.append((pos, pos + c)); pos += c
        new_chunks = [[] for _ in files]
        def owner(i):
            for k, (a, b) in enumerate(bounds):
                if a <= i < b: return k
            return len(bounds) - 1
        sm = difflib.SequenceMatcher(None, ol, nl, autojunk=False)
        for tag, i1, i2, j1, j2 in sm.get_opcodes():
            if tag == 'equal':
                for i in range(i1, i2): new_chunks[owner(i)].append(ol[i])
            else:
                k = owner(i1 if i1 < len(ol) else len(ol) - 1)
                if tag != 'delete': new_chunks[k].extend(nl[j1:j2])
        for f, ch, o in zip(files, new_chunks, old):
            if ''.join(ch) != o: wr(os.path.join(SRC, f), ''.join(ch)); changed += 1
    ok = do_build() == h
    print('resplit: parti cambiate', changed, '| ricostruzione identica:', ok); return ok

if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else ''
    if cmd == 'split':
        h = do_split(); b = do_build()
        print('split ok, identico:', b == h, len(json.load(open(MAN, encoding='utf8'))['parts']), 'parti')
        sys.exit(0 if b == h else 1)
    elif cmd == 'build':
        wr(IDX, do_build()); wr(os.path.join(ROOT, 'version.json'), version_json()); wr(os.path.join(ROOT, 'sw.js'), sw_js()); print('index.html costruito', os.path.getsize(IDX), 'byte')
    elif cmd == 'chunk': print('file spezzati:', do_chunk()); wr(IDX, do_build()) if False else None
    elif cmd == 'resplit': sys.exit(0 if do_resplit() else 1)
    elif cmd == 'check':
        ok = do_build() == rd(IDX) and rd(os.path.join(ROOT, 'version.json')) == version_json() and rd(os.path.join(ROOT, 'sw.js')) == sw_js(); print('index.html == build(src):', ok); sys.exit(0 if ok else 1)
    else: print(__doc__); sys.exit(2)
