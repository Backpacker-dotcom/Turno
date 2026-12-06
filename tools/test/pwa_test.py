import asyncio,json,base64,threading,sys,functools
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)));import fakefb,fixture
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.async_api import async_playwright
U='http://127.0.0.1:9911';APP='http://localhost:8765/Turno/'
threading.Thread(target=lambda:ThreadingHTTPServer(('127.0.0.1',9911),fakefb.H).serve_forever(),daemon=True).start()
class Q(SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    extensions_map={**SimpleHTTPRequestHandler.extensions_map,'.webmanifest':'application/manifest+json'}
threading.Thread(target=lambda:ThreadingHTTPServer(('127.0.0.1',8765),functools.partial(Q,directory=__import__('os').environ.get('TURNO_WWW','/home/claude/t/www'))).serve_forever(),daemon=True).start()
b64=lambda o:base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip('=');D=fakefb.DATA
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        async def ctx(**kw):
            c=await br.new_context(viewport={'width':390,'height':844},device_scale_factor=2,**kw);pg=await c.new_page();pg.errs=[];pg.on('pageerror',lambda e:pg.errs.append(str(e)));return c,pg
        _,M=await ctx();await M.goto(APP);await M.wait_for_timeout(2500)
        await M.evaluate(fixture.SET_JS,fixture.db());await M.evaluate("u=>localStorage.setItem('turno.cfg.v1',JSON.stringify({url:u,team:'t1',secret:'',user:'Ufuk',on:true,notif:{}}))",U);await M.reload();await M.wait_for_timeout(9000)
        await M.get_by_text('Personel',exact=True).last.click();await M.wait_for_timeout(500);await M.get_by_text('Deniz Aydın').first.click();await M.wait_for_timeout(600)
        await M.get_by_text('Bağlantı oluştur',exact=True).first.click();await M.wait_for_timeout(5000)
        T=D['teams']['t1'];pin=T['staff']['deniz']['pin'];pub=T['meta']['pub'];link=APP+'#p='+b64({'u':U,'s':'deniz','c':pin,'p':pub})
        info="""()=>({title:document.title,manifest:(document.querySelector('link[rel=manifest]')||{}).href||null,apple:!!document.querySelector('link[rel=apple-touch-icon]'),cap:!!document.querySelector('meta[name=apple-mobile-web-app-capable]'),banner:document.body.innerText.includes('ana ekrana ekle'),sw:null})"""
        cS,S=await ctx();await S.goto(link);await S.wait_for_timeout(6000)
        i=await S.evaluate(info);sw=await S.evaluate("navigator.serviceWorker.getRegistration().then(r=>!!r)")
        print('ANDROID:',i,'· sw:',sw,'· hatalar:',S.errs)
        cdp=await cS.new_cdp_session(S);print('  kurulabilirlik hataları:',(await cdp.send('Page.getInstallabilityErrors'))['installabilityErrors'])
        man=await cdp.send('Page.getAppManifest');print('  manifest okundu:',bool(man.get('data')),'· hata:',man.get('errors'))
        await S.screenshot(path='/home/claude/t/pwa_android.png')
        # ana ekrandan açılış: hash yok, aynı depo
        S2=await cS.new_page();S2.errs=[];await S2.goto(APP);await S2.wait_for_timeout(5000);t=await S2.inner_text('body');print('  hash olmadan açılış portalı buluyor:','Merhaba, Deniz' in t)
        # çevrimdışı açılış
        await cS.set_offline(True);S3=await cS.new_page()
        try: await S3.goto(APP);await S3.wait_for_timeout(4000);t3=await S3.inner_text('body');print('  çevrimdışı açılıyor:','Merhaba, Deniz' in t3)
        except Exception as e: print('  çevrimdışı açılmadı:',str(e)[:80])
        await cS.set_offline(False)
        # kapat
        await S.get_by_text('Kapat',exact=True).first.click();await S.wait_for_timeout(500);print('  kapatınca gizlendi:',not (await S.inner_text('body')).count('ana ekrana ekle'))
        # iOS
        cI,I=await ctx(user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1')
        await I.goto(link);await I.wait_for_timeout(6000);ii=await I.evaluate(info);print('iOS:',ii,'· Safari metni:','Paylaş simgesine' in await I.inner_text('body'),I.errs)
        await I.screenshot(path='/home/claude/t/pwa_ios.png')
        print('yönetici (web) hataları:',M.errs);await br.close()
asyncio.run(main())
