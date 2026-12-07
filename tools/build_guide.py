#!/usr/bin/env python3
"""Genera docs/guide/index.html (guida statica IT/AR) dagli stessi dati della guida nel programma (src/js/170-bp-guide-data.js).
   python3 tools/build_guide.py"""
import json, os, re, html
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(ROOT, 'src/js/170-bp-guide-data.js'), encoding='utf8').read()
d = json.loads(src[src.index('=') + 1:].strip().rstrip(';'))
def esc(s): return html.escape(str(s if s is not None else ''), quote=False)
def rich(s): return re.sub(r'&lt;(/?)(b|i|u|br|code|small)\s*/?&gt;', r'<\1\2>', esc(s))
def two(o, tag='span', cls=''):
    return ''.join('<%s class="l-%s %s" lang="%s">%s</%s>' % (tag, l, cls, l, rich(o.get(l, o.get('ar', ''))), tag) for l in ('ar', 'it'))
def cell(c): return two(c) if isinstance(c, dict) else '<span>%s</span>' % rich(c)
def block(b):
    t = b['t']
    if t == 'p': return '<p>' + two(b) + '</p>'
    if t == 'h': return '<h3>' + two(b) + '</h3>'
    if t == 'tip': return '<div class="call tip">💡 ' + two(b) + '</div>'
    if t == 'warn': return '<div class="call warn">⚠️ ' + two(b) + '</div>'
    if t == 'steps': return '<ol>' + ''.join('<li>' + two({l: re.sub(r'^\d+\)\s*', '', i.get(l, '')) for l in ('ar', 'it')}) + '</li>' for i in b['items']) + '</ol>'
    if t == 'btns': return '<ul class="btns">' + ''.join('<li><b>%s %s</b> %s</li>' % (esc(i.get('ico', '')), esc(i.get('lbl', '')), two(i)) for i in b['items']) + '</ul>'
    if t == 'formula': return '<div class="call"><code>%s</code> %s</div>' % (esc(b.get('text', '')), two(b))
    if t == 'flow': return '<div class="flow">' + ' ➜ '.join(('<span><a href="#%s">%s %s</a></span>' % (esc(i['go']), esc(i.get('ico', '')), two(i))) if i.get('go') else ('<span>%s %s</span>' % (esc(i.get('ico', '')), two(i))) for i in b['items']) + '</div>'
    if t == 'table':
        return '<div class="tw"><table><thead><tr>' + ''.join('<th>' + cell(h) + '</th>' for h in b['head']) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join('<td>' + cell(c) + '</td>' for c in r) + '</tr>' for r in b['rows']) + '</tbody></table></div>'
    if t == 'tabs':
        return ''.join('<h3>%s %s</h3>%s' % (esc(i.get('ico', '')), two(i), ''.join(block(x) for x in i.get('blocks', []))) for i in b['items'])
    return ''
CSS = '''
:root{--ink:#1f2328;--bg:#fbf8f3;--card:#fff;--line:#e7dfd3}*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.8 "IBM Plex Sans Arabic",system-ui,-apple-system,"Segoe UI",sans-serif}
header{position:sticky;top:0;z-index:5;background:#fff;border-bottom:1px solid var(--line);padding:10px 14px;display:flex;gap:10px;align-items:center;justify-content:space-between}
header h1{font-size:17px;margin:0}.lang button{border:1px solid var(--line);background:#fff;border-radius:99px;padding:6px 14px;font-weight:700;cursor:pointer}.lang button.on{background:#c8281e;color:#fff;border-color:#c8281e}
main{max-width:860px;margin:0 auto;padding:12px 14px 60px}nav.toc{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 18px}
nav.toc a{text-decoration:none;color:var(--ink);background:#fff;border:1px solid var(--line);border-radius:12px;padding:8px 12px;font-weight:700;font-size:14px}
section{background:var(--card);border:1px solid var(--line);border-inline-start:6px solid var(--sc);border-radius:14px;padding:14px 16px;margin:14px 0}
section h2{margin:0;font-size:20px}section .sum{margin:2px 0 8px;color:#667085;font-size:14px}h3{margin:18px 0 4px;color:var(--sc);font-size:16.5px}
.call{border-radius:10px;padding:10px 12px;margin:12px 0;background:#f2f7ff}.call.warn{background:#fff4ed}.call.tip{background:#ecfdf3}
ol{padding-inline-start:24px}li{margin:6px 0}code{background:#f2f4f7;border-radius:6px;padding:1px 6px;direction:ltr;unicode-bidi:embed}
.tw{overflow:auto}table{border-collapse:collapse;width:100%;font-size:14.5px}th,td{border:1px solid var(--line);padding:7px 9px;text-align:start;vertical-align:top}th{background:#f9f5ee}
body.ar .l-it,body.it .l-ar{display:none}body.ar{direction:rtl}body.it{direction:ltr;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
.flow{margin:10px 0}.btns{padding-inline-start:18px}footer{color:#667085;font-size:13px;text-align:center;margin-top:30px}
@media print{header,nav.toc{display:none}section{break-inside:avoid}}
'''
secs = ''.join('<section id="%s" style="--sc:%s"><h2>%s %s</h2><p class="sum">%s</p>%s</section>' % (s['id'], s.get('color', '#c8281e'), s['icon'], two(s['title']), two(s['summary']), ''.join(block(b) for b in s['blocks'])) for s in d['sections'])
toc = ''.join('<a href="#%s">%s %s</a>' % (s['id'], s['icon'], two(s['title'])) for s in d['sections'])
news = ''.join('<p><b>%s · v%s</b><br>%s</p>' % (esc(e['date']), esc(e['ver']), two(e)) for e in reversed(d['changelog'][-6:]))
page = '''<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Guida · دليل الاستخدام — POS Pro</title>
<meta name="robots" content="noindex"><style>%s</style></head><body class="ar">
<header><h1>📖 <span class="l-ar">دليل الاستخدام</span><span class="l-it">Guida all'uso</span></h1><div class="lang"><button data-l="ar" class="on">عربي</button> <button data-l="it">Italiano</button></div></header>
<main><nav class="toc">%s</nav>%s<section style="--sc:#ca8a04"><h2>🆕 <span class="l-ar">الجديد</span><span class="l-it">Novità</span></h2>%s</section>
<footer>%s v%s · %s</footer></main>
<script>(function(){var b=document.body;function s(l){b.className=l;document.documentElement.lang=l;document.documentElement.dir=l==='ar'?'rtl':'ltr';[].forEach.call(document.querySelectorAll('.lang button'),function(x){x.classList.toggle('on',x.dataset.l===l)});try{localStorage.setItem('bp_guide_lang',l)}catch(e){}}
var l=null;try{l=localStorage.getItem('bp_guide_lang')}catch(e){}if(l!=='it'&&l!=='ar')l=/^it/i.test(navigator.language||'')?'it':'ar';s(l);
document.querySelector('.lang').addEventListener('click',function(e){var x=e.target.closest('button');if(x)s(x.dataset.l)})})();</script></body></html>''' % (CSS, toc, secs, news, 'Guida / دليل', d['version'], d['updated'])
out = os.path.join(ROOT, 'docs/guide/index.html'); os.makedirs(os.path.dirname(out), exist_ok=True)
open(out, 'w', encoding='utf8', newline='').write(page); print('docs/guide/index.html', len(page) // 1024, 'KB', len(d['sections']), 'sezioni')
