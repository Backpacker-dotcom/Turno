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
KEEP = set(json.load(open(S('bundle.json')))['assets'])
for u in [u for u in man if u not in KEEP]:
    del man[u]; changed = True
if changed:
    s = s[:a] + json.dumps(man, separators=(',', ':')) + s[b:]
# 3) dış sayfa başlığı ve bağlantı önizlemesi (WhatsApp vb.)
HEAD = ('<title>Turno</title>\n  <meta name="description" content="Vardiya, izin ve talepler">\n'
        '  <meta property="og:title" content="Turno">\n  <meta property="og:description" content="Vardiya, izin ve talepler">\n'
        '  <meta property="og:image" content="https://backpacker-dotcom.github.io/Turno/icons/owl-512.png">\n'
        '  <meta name="theme-color" content="#F5EFE6">\n  <link rel="icon" type="image/png" href="icons/owl-192.png">\n'
        '  <link rel="apple-touch-icon" href="icons/owl-180.png">')
s = re.sub(r'<title>Turno</title>.*?<link rel="apple-touch-icon" href="[^"]*">', lambda m: HEAD, s, count=1, flags=re.S)
s = s.replace('<title>Bundled Page</title>', HEAD, 1)
PRE = ('<style id="t-pre">body,#__bundler_thumbnail{background:#2f3519!important}#__bundler_thumbnail svg{display:none}'
       '#__bundler_loading{opacity:0;z-index:2147483001!important}#__bundler_loading.err{opacity:1;left:16px!important;right:16px!important;bottom:24px!important;background:#1a1d0e!important;color:#f5efe6!important}'
       '@media (min-aspect-ratio:3/5){#t-splash{background-size:contain!important}}</style>')
s = re.sub(r'<style id="t-pre">.*?</style>\n?', '', s, count=1, flags=re.S)
s = s.replace('</head>', PRE + '\n</head>', 1)
for old in ('<rect width="100" height="100" fill="#F5EFE6"></rect><rect x="30" y="30" width="40" height="40" fill="#56663A"></rect>',
            '<circle cx="73" cy="29" r="7" fill="#E68E68"></circle><path d="M26 30h42a4.5 4.5 0 0 1 0 9H52.5v31a5 5 0 0 1-10 0V39H26a4.5 4.5 0 0 1 0-9z" fill="#F5EFE6"></path>'):
    s = s.replace(old, '', 1)
# açılış görseli ilk boyamadan itibaren dış sayfada; paket açılınca aynı öğe yeni belgeye taşınır
SPL = base64.b64encode(open(S('assets/splash.webp'), 'rb').read()).decode()
s = re.sub(r'<div id="t-splash"[^>]*></div>\n', '', s, count=1)
s = s.replace('<body>\n', '<body>\n<div id="t-splash" aria-hidden="true" style="position:fixed;inset:0;z-index:2147483000;background:#2f3519 url(data:image/webp;base64,' + SPL + ') center/cover no-repeat"></div>\n', 1)
if '/*t-keep*/' not in s:
    A = 'document.documentElement.replaceWith(doc.documentElement);'
    assert s.count(A) == 1, 'yükleyici değişmiş: replaceWith bulunamadı'
    s = s.replace(A, 'var __sp=document.getElementById("t-splash");' + A + 'if(__sp){var __ph=document.getElementById("t-splash");if(__ph)__ph.replaceWith(__sp);else if(document.body)document.body.appendChild(__sp);}/*t-keep*/', 1)
A2 = 'function setStatus(msg) { if (loading) loading.textContent = msg; }'
if A2 in s: s = s.replace(A2, "function setStatus(msg) { if (loading) { loading.textContent = msg; if (/^Error/.test(msg)) loading.className = 'err'; } }", 1)
s = s.replace('<div id="__bundler_loading">Unpacking...</div>', '<div id="__bundler_loading">Yükleniyor…</div>', 1)
open(P, 'w', encoding='utf-8').write(s)
open(os.path.join(ROOT, 'version.json'), 'w').write(json.dumps({'b': BID}) + '\n')
# doğrulama
a, b = span('__bundler/template'); assert json.loads(s[a:b]) == tpl, 'şablon doğrulanamadı'
print('sürüm', BID, '·', 'index.html hazır ·', len(s.encode()), 'bayt ·', 'şablon değişti' if tpl != old_tpl else 'şablon aynı', '·', 'varlık değişti' if changed else 'varlıklar aynı')
