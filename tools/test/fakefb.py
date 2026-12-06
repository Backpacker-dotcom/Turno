#!/usr/bin/env python3
"""Sahte Firebase RTDB (REST + SSE + basit kurallar) — yalnızca test için."""
import json,sys,threading,queue,os
from http.server import ThreadingHTTPServer,BaseHTTPRequestHandler
from urllib.parse import urlparse,unquote
DATA={};LOCK=threading.Lock();SUBS=[];NEWRULES=os.environ.get('NEWRULES','1')=='1';LOG=[]
def segs(p): return [unquote(x) for x in p.split('/') if x]
def allowed(s):
    if len(s)<2: return False
    if s[0]=='teams': return True
    if not NEWRULES: return False
    if s[0]=='pub': return len(s[1])>=20
    if s[0]=='portal': return len(s[1])>=10
    return False
def clean(v):
    if isinstance(v,dict):
        o={k:clean(x) for k,x in v.items()};o={k:x for k,x in o.items() if x is not None};return o or None
    if isinstance(v,list):
        o={str(i):clean(x) for i,x in enumerate(v)};o={k:x for k,x in o.items() if x is not None};return o or None
    return v
def get(s):
    cur=DATA
    for k in s:
        if not isinstance(cur,dict) or k not in cur: return None
        cur=cur[k]
    return cur
def setv(s,v):
    v=clean(v);cur=DATA
    for k in s[:-1]:
        if not isinstance(cur.get(k),dict): cur[k]={}
        cur=cur[k]
    if v is None: cur.pop(s[-1],None)
    else: cur[s[-1]]=v
    for sp,q in list(SUBS):
        if s[:len(sp)]==sp: q.put(('put','/'+'/'.join(s[len(sp):]),v))
        elif sp[:len(s)]==s: q.put(('put','/',get(sp)))
class H(BaseHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(self,*a): pass
    def cors(self):
        self.send_header('Access-Control-Allow-Origin','*');self.send_header('Access-Control-Allow-Methods','GET,PUT,PATCH,DELETE,OPTIONS');self.send_header('Access-Control-Allow-Headers','*')
    def out(self,code,obj):
        b=json.dumps(obj).encode();self.send_response(code);self.cors();self.send_header('Content-Type','application/json');self.send_header('Content-Length',str(len(b)));self.end_headers();self.wfile.write(b)
    def path_segs(self):
        p=urlparse(self.path).path
        if p.endswith('.json'): p=p[:-5]
        return segs(p)
    def do_OPTIONS(self): self.send_response(204);self.cors();self.send_header('Content-Length','0');self.end_headers()
    def do_GET(self):
        s=self.path_segs()
        if not allowed(s): LOG.append(('DENY GET','/'.join(s)));return self.out(401,{'error':'Permission denied'})
        if 'text/event-stream' in self.headers.get('Accept',''):
            q=queue.Queue();self.send_response(200);self.cors();self.send_header('Content-Type','text/event-stream');self.send_header('Cache-Control','no-cache');self.end_headers()
            with LOCK: q.put(('put','/',get(s)));SUBS.append((s,q))
            try:
                while True:
                    try: ev,p,d=q.get(timeout=15);self.wfile.write(('event: %s\ndata: %s\n\n'%(ev,json.dumps({'path':p,'data':d}))).encode())
                    except queue.Empty: self.wfile.write(b'event: keep-alive\ndata: null\n\n')
                    self.wfile.flush()
            except Exception: pass
            finally:
                with LOCK:
                    if (s,q) in SUBS: SUBS.remove((s,q))
            return
        with LOCK: self.out(200,get(s))
    def body(self): return json.loads(self.rfile.read(int(self.headers.get('Content-Length','0'))) or b'null')
    def do_PUT(self):
        s=self.path_segs();b=self.body()
        if not allowed(s): LOG.append(('DENY PUT','/'.join(s)));return self.out(401,{'error':'Permission denied'})
        with LOCK: setv(s,b)
        self.out(200,b)
    def do_PATCH(self):
        s=self.path_segs();b=self.body() or {}
        paths=[(s+segs(k),v) for k,v in b.items()]
        if not all(allowed(p) for p,_ in paths): LOG.append(('DENY PATCH','/'.join(s),list(b)[:3]));return self.out(401,{'error':'Permission denied'})
        with LOCK:
            for p,v in paths: setv(p,v)
        self.out(200,b)
if __name__=='__main__':
    ThreadingHTTPServer(('127.0.0.1',int(sys.argv[1]) if len(sys.argv)>1 else 9911),H).serve_forever()
