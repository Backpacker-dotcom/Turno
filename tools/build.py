#!/usr/bin/env python3
"""src/ içindeki kaynaklardan index.html'i yeniden üretir.
Değişmeyen parçalar index.html'deki haliyle aynen kalır; böylece hiçbir şey
değişmediyse çıktı bayt bayt aynıdır."""
import json, gzip, base64, html, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(ROOT, 'index.html')
S = lambda p: os.path.join(ROOT, 'src', p)
s = open(P, encoding='utf-8').read()
def span(tag):
    o = '<script type="%s">' % tag; a = s.find(o) + len(o); return a, s.find('</script>', a)
def enc_json(obj):  # orijinal paketleyicinin kaçış biçimi
    return json.dumps(obj, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\u002F')
# 1) şablon
shell = open(S('shell.html'), encoding='utf-8').read()
props = json.load(open(S('settings.json'), encoding='utf-8'))
props_attr = html.escape(json.dumps(props, ensure_ascii=False, separators=(',', ':')), quote=True).replace('&#x27;', "'")
tpl = shell.replace('__PROPS__', props_attr, 1).replace('__APP_JS__', open(S('app.js'), encoding='utf-8').read(), 1)
import hashlib
BID = hashlib.sha1(tpl.encode('utf-8')).hexdigest()[:12]
tpl = tpl.replace('__BUILD__', BID)
a, b = span('__bundler/template'); old_tpl = json.loads(s[a:b])
if tpl != old_tpl:
    s = s[:a] + enc_json(tpl) + s[b:]
# 2) varlıklar
a, b = span('__bundler/manifest'); man = json.loads(s[a:b]); changed = False
for u, info in json.load(open(S('bundle.json')))['assets'].items():
    raw = open(S(info['file']), 'rb').read()
    if u not in man:  # yeni varlık (ör. eklenen yazı tipi)
        man[u] = {'mime': info['mime'], 'compressed': bool(info.get('compressed')), 'data': base64.b64encode(gzip.compress(raw, mtime=0) if info.get('compressed') else raw).decode()}; changed = True; continue
    e = man[u]
    cur = base64.b64decode(e['data']); cur = gzip.decompress(cur) if e.get('compressed') else cur
    if raw != cur:
        e['data'] = base64.b64encode(gzip.compress(raw, mtime=0) if e.get('compressed') else raw).decode(); changed = True
if changed:
    s = s[:a] + json.dumps(man, separators=(',', ':')) + s[b:]
# 3) dış sayfa başlığı ve bağlantı önizlemesi (WhatsApp vb.)
HEAD = ('<title>Turno</title>\n  <meta name="description" content="Vardiya, izin ve talepler">\n'
        '  <meta property="og:title" content="Turno">\n  <meta property="og:description" content="Vardiya, izin ve talepler">\n'
        '  <meta property="og:image" content="https://backpacker-dotcom.github.io/Turno/icons/icon-512.png">\n'
        '  <meta name="theme-color" content="#F5EFE6">\n  <link rel="icon" type="image/png" href="icons/icon-192.png">\n'
        '  <link rel="apple-touch-icon" href="icons/icon-180.png">')
s = s.replace('<title>Bundled Page</title>', HEAD, 1)
PRE = ('<style id="t-pre">body,#__bundler_thumbnail{background:#2f3519!important}#__bundler_thumbnail svg{width:92px!important;height:92px!important}'
       '#__bundler_loading{left:0!important;right:0!important;bottom:72px!important;text-align:center;background:none!important;box-shadow:none!important;color:#e9dfc4!important;font:italic 15px Georgia,serif!important;opacity:.8}</style>\n</head>')
if 't-pre' not in s: s = s.replace('</head>', PRE, 1)
s = s.replace('<rect width="100" height="100" fill="#F5EFE6"></rect><rect x="30" y="30" width="40" height="40" fill="#56663A"></rect>', '<circle cx="73" cy="29" r="7" fill="#E68E68"></circle><path d="M26 30h42a4.5 4.5 0 0 1 0 9H52.5v31a5 5 0 0 1-10 0V39H26a4.5 4.5 0 0 1 0-9z" fill="#F5EFE6"></path>', 1)
s = s.replace('<div id="__bundler_loading">Unpacking...</div>', '<div id="__bundler_loading">Yükleniyor…</div>', 1)
open(P, 'w', encoding='utf-8').write(s)
open(os.path.join(ROOT, 'version.json'), 'w').write(json.dumps({'b': BID}) + '\n')
# doğrulama
a, b = span('__bundler/template'); assert json.loads(s[a:b]) == tpl, 'şablon doğrulanamadı'
print('sürüm', BID, '·', 'index.html hazır ·', len(s.encode()), 'bayt ·', 'şablon değişti' if tpl != old_tpl else 'şablon aynı', '·', 'varlık değişti' if changed else 'varlıklar aynı')
