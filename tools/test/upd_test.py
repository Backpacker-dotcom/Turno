import asyncio,threading,functools,subprocess,sys
sys.path.insert(0,'/home/claude/turno/tools/test');import fixture
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.async_api import async_playwright
class Q(SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    def end_headers(self): self.send_header('Cache-Control','max-age=600');super().end_headers()
    extensions_map={**SimpleHTTPRequestHandler.extensions_map,'.webmanifest':'application/manifest+json'}
threading.Thread(target=lambda:ThreadingHTTPServer(('127.0.0.1',8766),functools.partial(Q,directory='/home/claude/t/www')).serve_forever(),daemon=True).start()
APP='http://localhost:8766/Turno/';R='/home/claude/turno'
def sub(a,b):
    p=R+'/src/shell.html';t=open(p).read();assert a in t;open(p,'w').write(t.replace(a,b));print('  ',subprocess.run(['python3',R+'/tools/build.py'],capture_output=True,text=True).stdout.strip()[:40])
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        c=await br.new_context(viewport={'width':390,'height':844});pg=await c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        navs=[];pg.on('framenavigated',lambda f:navs.append(1))
        await pg.goto(APP);await pg.wait_for_timeout(2500);await pg.evaluate(fixture.SET_JS,fixture.db());await pg.reload();await pg.wait_for_timeout(5000)
        b0=await pg.evaluate("document.body.innerText.includes('Uyarılar')");n0=len(navs);print('1 açıldı, yeniden yükleme döngüsü yok:',b0,n0)
        sub('>Uyarılar<','>Uyarılar TEST<')
        await pg.wait_for_timeout(1500);print('2 yayın sonrası hâlâ eski (beklenen):',not await pg.evaluate("document.body.innerText.includes('Uyarılar TEST')"))
        await pg.evaluate("document.dispatchEvent(new Event('visibilitychange'))");await pg.wait_for_timeout(6000)
        print('3 uygulamaya dönünce kendiliğinden yeni sürüm:',await pg.evaluate("document.body.innerText.includes('Uyarılar TEST')"),'· veri duruyor:',await pg.evaluate("Object.keys(JSON.parse(localStorage.getItem('turno.db.v1')).staff).length"))
        n1=len(navs);await pg.wait_for_timeout(4000);print('  döngü yok:',len(navs)==n1)
        # açık form varken yenilemesin
        sub('>Uyarılar TEST<','>Uyarılar<')
        await pg.get_by_text('Talep / not',exact=True).first.click();await pg.wait_for_timeout(600)
        await pg.evaluate("document.dispatchEvent(new Event('visibilitychange'))");await pg.wait_for_timeout(5000)
        print('4 form açıkken yenilemedi:',await pg.evaluate("document.body.innerText.includes('Uyarılar TEST')"))
        # çevrimdışı yeniden açılış (servis çalışanı)
        pg2=await c.new_page();await pg2.goto(APP);await pg2.wait_for_timeout(4000);print('5 yeni sekme güncel sürümü alıyor:',not await pg2.evaluate("document.body.innerText.includes('Uyarılar TEST')"))
        await c.set_offline(True);pg3=await c.new_page()
        try: await pg3.goto(APP);await pg3.wait_for_timeout(3000);print('6 çevrimdışı açılıyor:',await pg3.evaluate("document.body.innerText.includes('Uyarılar')"))
        except Exception as e: print('6 çevrimdışı açılmadı',str(e)[:60])
        print('hatalar:',errs);await br.close()
asyncio.run(main())
