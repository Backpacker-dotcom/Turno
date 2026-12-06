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
a, b = span('__bundler/template'); old_tpl = json.loads(s[a:b])
if tpl != old_tpl:
    s = s[:a] + enc_json(tpl) + s[b:]
# 2) varlıklar
a, b = span('__bundler/manifest'); man = json.loads(s[a:b]); changed = False
for u, info in json.load(open(S('bundle.json')))['assets'].items():
    raw = open(S(info['file']), 'rb').read(); e = man[u]
    cur = base64.b64decode(e['data']); cur = gzip.decompress(cur) if e.get('compressed') else cur
    if raw != cur:
        e['data'] = base64.b64encode(gzip.compress(raw, mtime=0) if e.get('compressed') else raw).decode(); changed = True
if changed:
    s = s[:a] + json.dumps(man, separators=(',', ':')) + s[b:]
open(P, 'w', encoding='utf-8').write(s)
# doğrulama
a, b = span('__bundler/template'); assert json.loads(s[a:b]) == tpl, 'şablon doğrulanamadı'
print('index.html hazır ·', len(s.encode()), 'bayt ·', 'şablon değişti' if tpl != old_tpl else 'şablon aynı', '·', 'varlık değişti' if changed else 'varlıklar aynı')
