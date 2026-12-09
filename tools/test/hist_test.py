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
        # 12 hafta önce ayrılmış biri: eski haftalarda görünmeli, çıkış nedeni aynalara sızmamalı
        db['staff']['eski']=dict(id='eski',name='Tuna Eren',key='TUNA EREN',role='Receptionist',home='elia',start='2022-01-10',ap=0,ord=99,fm=[],use=[],debt=[],yl=[],adj={},status='left',exit=dict(d=str(mon-datetime.timedelta(days=7*12)),reason='GİZLİ-NEDEN'))
        for w in db['weeks']:
            if w<str(mon-datetime.timedelta(days=7*12)): db['weeks'][w]['cells']['eski']=[dict(raw='16:00-24:00',loc='elia')]*5+[dict(raw='OFF',loc='elia')]*2
        M=await ctx();M.patches=[];M.on('request',lambda r:M.patches.append(len(r.post_data or '')) if r.method=='PATCH' and '/w/' in (r.post_data or '') else None)
        await M.goto(APP);await M.wait_for_timeout(2000)
        await M.evaluate(fixture.SET_JS,db);await M.evaluate("u=>localStorage.setItem('turno.cfg.v1',JSON.stringify({url:u,team:'gecmis',secret:'',user:'Ufuk',on:true,notif:{}}))",U)
        await M.reload();await M.wait_for_timeout(9000)
        pins={}
        for nm,sid in [('Deniz Aydın','deniz'),('Emre Yıldız','emre'),('Kaan Polat','kaan')]:
            await M.get_by_text('Personel',exact=True).last.click();await M.wait_for_timeout(500)
            await M.get_by_text(nm).first.click();await M.wait_for_timeout(600)
            await M.get_by_text('Bağlantı oluştur',exact=True).first.click();await M.wait_for_timeout(4500)
            pins[sid]=D['teams']['gecmis']['staff'][sid].get('pin')
        pub=D['teams']['gecmis']['meta']['pub'];pw=sorted(D['pub'][pub]['weeks']);mew=sorted(D['portal'][pins['deniz']].get('mew',{}))
        pubh=D['teams']['gecmis']['meta'].get('pubh');AR=D['pub'].get(pubh,{}) if pubh else {}
        print('0 arşiv anahtarı:',bool(pubh) and pubh!=pub,'· arşiv haftası:',len(AR.get('w',{})),'· dizin:',len(AR.get('idx',{})),'· ayrılan personel:',[s['name'] for s in AR.get('staff',{}).values()],'· canlı aynada hk:',D['pub'][pub].get('hk')==pubh)
        print('  çıkış nedeni sızıyor mu:','GİZLİ-NEDEN' in json.dumps(D['pub'])+json.dumps(D['portal']),'· arşiv gönderimi (kez):',len(M.patches))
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
        print('5 yedi hafta öncesinde ekip çizelgesi (arşivden):','Selin' in t or 'Melis' in t,'· not yok:','açılamıyor' not in t and 'yükleniyor' not in t,'· ayrılan henüz yok (12 hf önce ayrıldı):','Tuna' not in t)
        await S.get_by_text('Haftam',exact=True).first.click();await S.wait_for_timeout(300)
        for i in range(5): await S.get_by_text('›',exact=True).first.click();await S.wait_for_timeout(250)
        await S.get_by_text('Çizelge',exact=True).first.click();await S.wait_for_timeout(600);t=await body(S)
        print('6 iki hafta öncesinde ekip çizelgesi açık:','Selin' in t or 'Melis' in t)
        await S.get_by_text('Haftam',exact=True).first.click();await S.wait_for_timeout(300)
        # tarihe atlama: 12 hafta önce; kayıt olmayan çok eski hafta; işe girişten önceki tarih → işe giriş haftasına kırpılır
        async def jump(pg,d):
            await pg.evaluate("""d=>{const i=document.querySelector('input[type=date][aria-label="Tarihe git"]');const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;set.call(i,d);i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));}""",d);await pg.wait_for_timeout(500)
        await jump(S,str(mon-datetime.timedelta(days=7*14-3)));t=await body(S);print('7 tarihe git (14 hafta önce):','gün çalışma' in t)
        await S.get_by_text('Çizelge',exact=True).first.click();await S.wait_for_timeout(1500);t=await body(S);print('  o haftada ayrılan personel de görünüyor:','Tuna' in t)
        if SHOT: await S.screenshot(path=SHOT+'_3.png')
        got=sorted(json.loads(await S.evaluate("localStorage.getItem('turno.parch.v1')")).get('w',{}).keys());print('  indirilen arşiv haftası:',len(got),'(yalnızca bakılanlar)')
        await S.get_by_text('Haftam',exact=True).first.click();await S.wait_for_timeout(300)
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
        # 10 hafta önce giren, daha eski haftayı indiremez (arayüz sınırı)
        await E.get_by_text('Çizelge',exact=True).first.click();await E.wait_for_timeout(1500);gotE=sorted(json.loads(await E.evaluate("localStorage.getItem('turno.parch.v1')")).get('w',{}).keys())
        print('  on hafta önce giren: indirdiği en eski hafta',gotE[0] if gotE else None,'≥ işe giriş haftası:',(not gotE) or gotE[0]>=str(mon-datetime.timedelta(days=70)),'· ekip görünüyor:','Selin' in await body(E))
        # yönetici yeniden açınca arşivi baştan göndermemeli
        n0=len(M.patches);await M.reload();await M.wait_for_timeout(9000);print('  yönetici yeniden açıldı → arşiv yeniden gönderildi mi:',len(M.patches)>n0)
        # eski tip (yetkili) bağlantı ve yönetici
        Lg=await ctx();await Lg.goto(APP+'#p='+b64({'u':U,'t':'gecmis','k':'','s':'deniz','c':pins['deniz']}));await Lg.wait_for_timeout(4000)
        print('11 eski tip bağlantı açılıyor:','Deniz' in await body(Lg),Lg.errs,'· yönetici hataları:',M.errs)
        await br.close()
asyncio.run(main())
