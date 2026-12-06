#!/usr/bin/env python3
"""index.html paketini düzenlenebilir kaynak dosyalarına açar (src/)."""
import json, gzip, base64, html, re, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
def blk(tag):
    o = '<script type="%s">' % tag; a = s.find(o) + len(o); return s[a:s.find('</script>', a)]
man = json.loads(blk('__bundler/manifest'))
tpl = json.loads(blk('__bundler/template'))
m = re.search(r'(<script type="text/x-dc"[^>]*?data-props=")([^"]*)("[^>]*>)', tpl)
props = json.loads(html.unescape(m.group(2)))
js_a = m.end(); js_b = tpl.find('</script>', js_a)
shell = tpl[:m.start(2)] + '__PROPS__' + tpl[m.end(2):js_a] + '__APP_JS__' + tpl[js_b:]
S = lambda p: os.path.join(ROOT, 'src', p)
open(S('shell.html'), 'w', encoding='utf-8').write(shell)
open(S('app.js'), 'w', encoding='utf-8').write(re.sub(r"const BUILD='[0-9a-f]{12}'", "const BUILD='__BUILD__'", tpl[js_a:js_b]))
json.dump(props, open(S('settings.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
ext = {e['uuid']: e['id'] for e in json.loads(blk('__bundler/ext_resources'))}
names = {}
try: KNOWN = {k: v['file'] for k, v in json.load(open(S('bundle.json')))['assets'].items()}
except Exception: KNOWN = {}
for u, e in man.items():
    raw = base64.b64decode(e['data'])
    if e.get('compressed'): raw = gzip.decompress(raw)
    if u in KNOWN: name = KNOWN[u]
    elif u in ext: name = 'runtime/' + ext[u].split('/')[-1]
    elif e['mime'].startswith('font'): name = 'assets/font-%s.woff2' % u[:8]
    elif e['mime'].startswith('image'): name = 'assets/img-%s.%s' % (u[:8], e['mime'].split('/')[-1])
    else: name = 'runtime/dc-runtime.js'
    open(S(name), 'wb').write(raw)
    names[u] = {'file': name, 'mime': e['mime'], 'compressed': bool(e.get('compressed'))}
open(S('bundle.json'), 'w').write(json.dumps({'assets': names, 'page_order': json.loads(blk('__bundler/page_order')), 'ext_resources': json.loads(blk('__bundler/ext_resources'))}, indent=2))
print('Açıldı:', ', '.join(sorted(v['file'] for v in names.values())))
