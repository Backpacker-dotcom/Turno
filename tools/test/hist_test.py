"""Personel portalı: geçmiş haftalara gitme (işe giriş haftasına kadar). Uydurma ekip + sahte RTDB."""
import asyncio,json,base64,threading,sys,os,datetime
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import fakefb,fixture
from http.server import ThreadingHTTPServer
from playwright.async_api import async_playwright
PORT=9913;U=f'http://127.0.0.1:{PORT}';APP='file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..','index.html'))
SHOT=os.environ.get('SHOT')
threading.Thread(target=lambda:ThreadingHTTPServer(('127.0.0.1',PORT),fakefb.H).serve_forever(),daemon=True).start()
b64=lambda o:base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip('=')
D=fakefb.DATA
today=datetime.date.today();mon=today-datetime.timedelta(days=today.weekday())
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        async def ctx():
            c=await br.new_context(viewport={'width':390,'height':844});pg=await c.new_page();pg.errs=[]
            pg.on('pageerror',lambda e:pg.errs.append(str(e)));return pg
        db=fixture.db(weeks_back=30)
        db['staff']['kaan']['start']=str(mon)                       # bu hafta işe giren
        db['staff']['emre']['start']=str(mon-datetime.timedelta(days=7*10-2))  # 10 hafta önce, çarşamba
        for w in list(db['weeks']):
            if w<str(mon-datetime.timedelta(days=7*10)): db['weeks'][w]['cells'].pop('emre',None)
            if w<str(mon): db['weeks'][w]['cells'].pop('kaan',None)
        M=await ctx();await M.goto(APP);await M.wait_for_timeout(2000)
        await M.evaluate(fixture.SET_JS,db);await M.evaluate("u=>localStorage.setItem('turno.cfg.v1',JSON.stringify({url:u,team:'gecmis',secret:'',user:'Ufuk',on:true,notif:{}}))",U)
        await M.reload();await M.wait_for_timeout(9000)
        pins={}
        for nm,sid in [('Deniz Aydın','deniz'),('Emre Yıldız','emre'),('Kaan Polat','kaan')]:
            await M.get_by_text('Personel',exact=True).last.click();await M.wait_for_timeout(500)
            await M.get_by_text(nm).first.click();await M.wait_for_timeout(600)
            await M.get_by_text('Bağlantı oluştur',exact=True).first.click();await M.wait_for_timeout(4500)
            pins[sid]=D['teams']['gecmis']['staff'][sid].get('pin')
        pub=D['teams']['gecmis']['meta']['pub'];pw=sorted(D['pub'][pub]['weeks']);mew=sorted(D['portal'][pins['deniz']].get('mew',{}))
        print('1 pub aynası hafta sayısı:',len(pw),'· en eski:',pw[0],'· kendi eski haftaları (mew):',len(mew),'· en eski:',mew[0] if mew else None)
        S=await ctx();await S.goto(APP+'#p='+b64({'u':U,'s':'deniz','c':pins['deniz'],'p':pub}));await S.wait_for_timeout(5000)
        body=lambda pg:pg.inner_text('body')
        chips=lambda pg:pg.evaluate("Array.from(document.querySelectorAll('button')).map(b=>b.innerText.trim()).filter(t=>/Geçmiş|hafta|^‹$|^›$|^\\d\\d\\.\\d\\d/.test(t)).slice(0,8)")
        t=await body(S);print('2 portal açıldı:','Deniz' in t,'· çipler:',await chips(S),'· tarihe git düğmesi:',await S.evaluate("!!document.querySelector('input[type=date][aria-label=\"Tarihe git\"]')"))
        if SHOT: await S.screenshot(path=SHOT+'_1.png')
        await S.get_by_text('‹ Geçmiş',exact=True).first.click();await S.wait_for_timeout(500)
        t=await body(S);print('3 geçen hafta:','Geçen hafta' in t,'· vardiya görünüyor:','gün çalışma' in t,'· çipler:',await chips(S))
        for i in range(6): await S.get_by_text('‹',exact=True).first.click();await S.wait_for_timeout(250)
        t=await body(S);wk7=mon-datetime.timedelta(days=49);print('4 yedi hafta önce (pub dışı, kendi aynası):','gün çalışma' in t,'· başlıkta yıl:',str(wk7.year) in t,'· hatalar:',S.errs)
        if SHOT: await S.screenshot(path=SHOT+'_2.png')
        await S.get_by_text('Çizelge',exact=True).first.click();await S.wait_for_timeout(600);t=await body(S)
        print('5 eski haftada ekip çizelgesi kapalı notu:','Dört haftadan eski' in t,'· başka personel adı yok:','Selin' not in t)
        if SHOT: await S.screenshot(path=SHOT+'_3.png')
        await S.get_by_text('Haftam',exact=True).first.click();await S.wait_for_timeout(300)
        for i in range(5): await S.get_by_text('›',exact=True).first.click();await S.wait_for_timeout(250)
        await S.get_by_text('Çizelge',exact=True).first.click();await S.wait_for_timeout(600);t=await body(S)
        print('6 iki hafta öncesinde ekip çizelgesi açık:','Dört haftadan eski' not in t and ('Selin' in t or 'Melis' in t))
        await S.get_by_text('Haftam',exact=True).first.click();await S.wait_for_timeout(300)
        # tarihe atlama: 12 hafta önce; kayıt olmayan çok eski hafta; işe girişten önceki tarih → işe giriş haftasına kırpılır
        async def jump(pg,d):
            await pg.evaluate("""d=>{const i=document.querySelector('input[type=date][aria-label="Tarihe git"]');const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;set.call(i,d);i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));}""",d);await pg.wait_for_timeout(500)
        await jump(S,str(mon-datetime.timedelta(days=7*12-3)));t=await body(S);print('7 tarihe git (12 hafta önce):','gün çalışma' in t)
        await jump(S,str(mon-datetime.timedelta(days=7*60)));t=await body(S);print('  kayıt olmayan eski hafta:','kayıtlı çizelge yok' in t)
        await jump(S,'2020-01-06');t=await body(S);mn=await S.evaluate("document.querySelector('input[type=date][aria-label=\"Tarihe git\"]').value")
        print('  işe girişten önceki tarih → açılan hafta:',mn,'(işe giriş 2023-04-17)')
        await S.get_by_text('‹',exact=True).first.click();await S.wait_for_timeout(300);mn2=await S.evaluate("document.querySelector('input[type=date][aria-label=\"Tarihe git\"]').value");print('  daha geriye gidilmiyor:',mn2==mn)
        await S.get_by_text('Bu hafta',exact=True).first.click();await S.wait_for_timeout(300)
        await S.get_by_text('Bakiyem',exact=True).first.click();await S.wait_for_timeout(500);print('8 bakiye:','Genel durum' in await body(S),'· hatalar:',S.errs)
        # 10 hafta önce işe giren
        E=await ctx();await E.goto(APP+'#p='+b64({'u':U,'s':'emre','c':pins['emre'],'p':pub}));await E.wait_for_timeout(5000)
        await jump(E,'2020-01-06');mnE=await E.evaluate("document.querySelector('input[type=date][aria-label=\"Tarihe git\"]').value");t=await body(E)
        print('9 on hafta önce giren → en eski hafta:',mnE,'beklenen:',str(mon-datetime.timedelta(days=70)),'·',mnE==str(mon-datetime.timedelta(days=70)),'· hatalar:',E.errs)
        if SHOT: await E.screenshot(path=SHOT+'_4.png')
        # bu hafta işe giren: geçmiş düğmesi yok
        K=await ctx();await K.goto(APP+'#p='+b64({'u':U,'s':'kaan','c':pins['kaan'],'p':pub}));await K.wait_for_timeout(5000);t=await body(K)
        print('10 bu hafta giren → geçmiş düğmesi yok:','Geçmiş' not in t and not await K.evaluate("!!document.querySelector('input[type=date][aria-label=\"Tarihe git\"]')"),'· açıldı:','Kaan' in t,'· hatalar:',K.errs)
        # eski tip (yetkili) bağlantı ve yönetici
        Lg=await ctx();await Lg.goto(APP+'#p='+b64({'u':U,'t':'gecmis','k':'','s':'deniz','c':pins['deniz']}));await Lg.wait_for_timeout(4000)
        print('11 eski tip bağlantı açılıyor:','Deniz' in await body(Lg),Lg.errs,'· yönetici hataları:',M.errs)
        await br.close()
asyncio.run(main())
