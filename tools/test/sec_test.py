import asyncio,json,base64,threading,sys,os,time
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)));import fakefb,fixture
from http.server import ThreadingHTTPServer
from playwright.async_api import async_playwright
PORT=9911;U=f'http://127.0.0.1:{PORT}';APP='file://'+__import__('os').path.abspath(__import__('os').path.join(__import__('os').path.dirname(__file__),'..','..','index.html'))
threading.Thread(target=lambda:ThreadingHTTPServer(('127.0.0.1',PORT),fakefb.H).serve_forever(),daemon=True).start()
b64=lambda o:base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip('=')
D=fakefb.DATA
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        async def ctx(tag):
            c=await br.new_context(viewport={'width':390,'height':844});pg=await c.new_page();pg.errs=[];pg.reqs=[]
            pg.on('pageerror',lambda e:pg.errs.append(str(e)));pg.on('request',lambda r:pg.reqs.append(r.method+' '+r.url) if '127.0.0.1' in r.url else None);return pg
        M=await ctx('M')
        await M.goto(APP);await M.wait_for_timeout(2000)
        await M.evaluate(fixture.SET_JS,fixture.db());await M.evaluate("u=>localStorage.setItem('turno.cfg.v1',JSON.stringify({url:u,team:'eskikod',secret:'',user:'Ufuk',on:true,notif:{}}))",U)
        await M.reload();await M.wait_for_timeout(9000)
        T=D.get('teams',{}).get('eskikod',{})
        print('1 ekip yüklendi:',len(T.get('staff',{})),'personel · meta.pub:',bool(T.get('meta',{}).get('pub')),'· pub aynası:',list(D.get('pub',{}).keys())[:1]!=[] )
        # link oluştur (Mert)
        await M.get_by_text('Personel',exact=True).last.click();await M.wait_for_timeout(500)
        await M.get_by_text('Deniz Aydın').first.click();await M.wait_for_timeout(600)
        await M.get_by_text('Bağlantı oluştur',exact=True).first.click();await M.wait_for_timeout(5000)
        T=D['teams']['eskikod'];pin=T['staff']['deniz'].get('pin');pub=T['meta']['pub'];pubh=T['meta'].get('pubh')
        print('2 pin uzunluğu:',len(pin or ''),'· portal aynası var:',pin in D.get('portal',{}),'· ayna anahtarları:',sorted(D['portal'][pin].keys()) if pin in D.get('portal',{}) else None)
        mir=json.dumps(D['pub'][pub]);print('  pub aynasında pin sızıyor mu:', any((s.get('pin') or 'x') in mir for s in T['staff'].values() if s.get('pin')), '· fm/izin kaydı var mı:', '"fm"' in mir or '"ap"' in mir)
        # personel v2
        S=await ctx('S');await S.goto(APP+'#p='+b64({'u':U,'s':'deniz','c':pin,'p':pub}));await S.wait_for_timeout(5000)
        txt=await S.inner_text('body');print('3 portal açıldı:', 'Deniz' in txt, '· geçersiz:', 'geçersiz' in txt,'· hatalar:',S.errs)
        print('  personel istekleri teams/ içeriyor mu:',any('/teams/' in r for r in S.reqs),'·',sorted(set(r.split('127.0.0.1:9911')[1].split('/')[1] for r in S.reqs)))
        await S.get_by_text('Bakiyem',exact=True).first.click();await S.wait_for_timeout(600);t2=await S.inner_text('body');print('  bakiye görünüyor:','Genel durum' in t2)
        await S.get_by_text('Haftam',exact=True).first.click();await S.wait_for_timeout(400)
        await S.get_by_text('Yeni talep',exact=True).first.click();await S.wait_for_timeout(800)
        btns=await S.evaluate("Array.from(document.querySelectorAll('button')).map(b=>b.innerText.trim().split('\\n')[0]).filter(Boolean)");print('  sheet düğmeleri:',btns[-14:])
        await S.get_by_text('Y-İZİN',exact=True).last.click();await S.get_by_text('Kaydet',exact=True).last.click();await S.wait_for_timeout(2500)
        out=D['portal'][pin].get('out',{});print('4 talep outbox:',list(out.get('reqs',{}).keys()),'· ekip verisinde henüz yok:',len(D['teams']['eskikod'].get('reqs',{}))==0)
        await M.evaluate("document.dispatchEvent(new Event('visibilitychange'))");await M.wait_for_timeout(6000)
        rq=D['teams']['eskikod'].get('reqs',{});r0=list(rq.values())[0] if rq else {}
        print('5 yönetici aldı:',len(rq),'· who/status/src:',r0.get('who'),r0.get('status'),r0.get('src'),'· outbox temiz:',not D['portal'][pin].get('out'),'· pub aynasında:',len(D['pub'][pub].get('reqs',{})))
        await S.get_by_text('Talepler',exact=True).first.click();await S.wait_for_timeout(800);print('  personel talebini görüyor:','Y-İZİN' in await S.inner_text('body'))
        # sahte / zararlı outbox girdisi: başkası adına ve onaylı gibi
        import urllib.request
        def patch(path,obj):
            rq=urllib.request.Request(U+path,data=json.dumps(obj).encode(),method='PATCH')
            try: return urllib.request.urlopen(rq).status
            except Exception as e: return getattr(e,'code',str(e))
        def getj(path):
            try: return urllib.request.urlopen(U+path).status
            except Exception as e: return getattr(e,'code',str(e))
        patch('/portal/'+pin+'.json',{'out/reqs/sahte1':{'who':'selin','status':'onay','from':'2026-12-20','to':'2026-12-21','kind':'izin','code':'Y-İZİN','at':1}})
        await M.evaluate("document.dispatchEvent(new Event('visibilitychange'))");await M.wait_for_timeout(5000)
        f=D['teams']['eskikod']['reqs'].get('sahte1',{});print('6 sahte talep düzeltildi → who/status:',f.get('who'),f.get('status'))
        print('  dışarıdan okuma: /portal.json',getj('/portal.json'),'· /pub.json',getj('/pub.json'),'· /.json',getj('/.json'),'· kısa anahtar',getj('/portal/abc.json'))
        # eski tip (yetkili) bağlantı hâlâ çalışıyor mu
        Lg=await ctx('L');await Lg.goto(APP+'#p='+b64({'u':U,'t':'eskikod','k':'','s':'deniz','c':pin}));await Lg.wait_for_timeout(4000)
        print('7 eski tip bağlantı açılıyor:','Deniz' in await Lg.inner_text('body'),Lg.errs)
        # yenileme
        await M.get_by_text('Daha fazla',exact=True).last.click();await M.wait_for_timeout(400);await M.get_by_text('Ayarlar',exact=True).first.click();await M.wait_for_timeout(600)
        at=await M.inner_text('body');print('8 güvenlik kartı:','Güvenlik' in at,'· durum Açık:','Personel bağlantılarında ekip kodu yok' in at)
        await M.get_by_text('Ekip kodunu ve tüm bağlantıları yenile',exact=True).first.click();await M.wait_for_timeout(400)
        await M.get_by_text('Evet, yenile',exact=True).first.click();await M.wait_for_timeout(7000)
        teams=D['teams'];newT=[k for k in teams if k!='eskikod'];nt=teams[newT[0]] if newT else {}
        print('9 eski ekip:',teams.get('eskikod'),'· yeni kod uzunluğu:',len(newT[0]) if newT else None,'· personel:',len(nt.get('staff',{})),'· talepler taşındı:',len(nt.get('reqs',{})))
        npin=nt['staff']['deniz']['pin'];print('  eski pin silindi:',pin not in D.get('portal',{}),'· eski pub silindi:',pub not in D.get('pub',{}),'· eski arşiv silindi:',bool(pubh) and pubh not in D.get('pub',{}),'· yeni arşiv anahtarı:',bool(nt['meta'].get('pubh')) and nt['meta'].get('pubh')!=pubh,'· yeni ayna:',npin in D.get('portal',{}),nt['meta']['pub'] in D.get('pub',{}))
        await S.wait_for_timeout(1500);print('  eski güvenli bağlantı geçersiz:','geçersiz' in await S.inner_text('body'),'· eski tip bağlantı geçersiz:','geçersiz' in await Lg.inner_text('body'))
        cfg=json.loads(await M.evaluate("localStorage.getItem('turno.cfg.v1')"));print('  yönetici yeni koda geçti:',cfg['team']==newT[0],'· hatalar:',M.errs,S.errs,Lg.errs)
        # eski cihaz eski koda bağlanmaya çalışırsa veriyi geri yüklemesin
        O=await ctx('O');await O.goto(APP);await O.wait_for_timeout(1500)
        await O.evaluate(fixture.SET_JS,fixture.db());await O.evaluate("u=>localStorage.setItem('turno.cfg.v1',JSON.stringify({url:u,team:'eskikod',secret:'',user:'Eski',on:true,notif:{}}))",U);await O.reload();await O.wait_for_timeout(5000)
        print('10 eski cihaz veriyi geri yüklemedi:',set(D['teams']['eskikod'].keys())=={'moved'},'· bulut kapandı:',json.loads(await O.evaluate("localStorage.getItem('turno.cfg.v1')"))['on']==False)
        print('RED kayıtları:',fakefb.LOG[:8])
        # eski kurallar senaryosu
        fakefb.NEWRULES=False;N=await ctx('N');await N.goto(APP);await N.wait_for_timeout(1500)
        await N.evaluate(fixture.SET_JS,fixture.db());await N.evaluate("u=>localStorage.setItem('turno.cfg.v1',JSON.stringify({url:u,team:'baska',secret:'',user:'X',on:true,notif:{}}))",U);await N.reload();await N.wait_for_timeout(9000)
        await N.get_by_text('Daha fazla',exact=True).last.click();await N.wait_for_timeout(400);await N.get_by_text('Ayarlar',exact=True).first.click();await N.wait_for_timeout(600)
        nt2=await N.inner_text('body');print('11 eski kurallarda: ana eşitleme çalışıyor:',len(D['teams'].get('baska',{}).get('staff',{})),'· uyarı:','Kurallar bekliyor' in nt2,N.errs)
        await N.screenshot(path='/home/claude/t/sec_rules.png');await M.screenshot(path='/home/claude/t/sec_ok.png')
        await br.close()

asyncio.run(main())
