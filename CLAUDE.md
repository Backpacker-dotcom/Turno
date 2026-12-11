# Turno — geliştirme rehberi

Turno, Ortunç Otel · Elia Otel · Spa personeli için vardiya, fazla mesai, izin ve talep takibi uygulaması. Sahibi Ufuk Gülen (FOM). Uygulama Türkçe; kullanıcıyla Türkçe konuş.

## Dosya düzeni

| Yol | Ne |
|---|---|
| `index.html` | **Canlı uygulama.** Tek dosyalık paket (Claude Design / x-dc dışa aktarımı). Elle düzenleme; `src/`'den üret. |
| `src/app.js` | Uygulamanın tüm mantığı (React bileşeni `Component extends DCLogic`, ~1170 satır). Asıl düzenlenecek dosya. |
| `src/shell.html` | Ekran şablonu: HTML/CSS, `{{ }}` bağları, `<sc-if>`/`<sc-for>`, `sc-camel-on-click`. İçinde `__PROPS__` ve `__APP_JS__` yer tutucuları var; dokunma. |
| `src/settings.json` | Tasarım panelinde görünen ayarlar (`expiryWarnDays`, `portalPreview`). Bileşende `this.props.<ad>`. |
| `src/runtime/` | x-dc çalışma zamanı + React 18.3.1. Değiştirme. |
| `src/assets/` | Gömülü yazı tipleri (woff2). |
| `src/bundle.json` | Paket haritası (uuid → dosya). Elle değiştirme. |
| `tools/unpack.py` | `index.html` → `src/` (biri GitHub'da index.html'i elle değiştirirse önce bunu çalıştır). |
| `tools/build.py` | `src/` → `index.html`. Değişmeyen parçalar aynen kalır; hiçbir şey değişmediyse çıktı bayt bayt aynıdır. |
| `.github/workflows/android.yml` | APK'yı üreten iş akışı; Java/Android kodu bu dosyanın içinde heredoc olarak yazılı. |
| `release.keystore` | APK imza anahtarı. Silme/değiştirme: değişirse telefonlardaki uygulama güncellenemez. |

## Geliştirme döngüsü

1. `src/app.js` / `src/shell.html` / `src/settings.json` düzenle.
2. `python3 tools/build.py`
3. Kontrol: `index.html`'i headless Chrome ile aç (`/usr/bin/google-chrome`, Playwright), 390 px telefon genişliğinde ekran görüntüsü al, `pageerror` olmasın.
4. Commit + push → `main`. Kullanıcıya sormadan push etme (canlı uygulama herkeste değişir).

## Yayın ve güncelleme nasıl işler

- **Web / personel portalı:** GitHub Pages → `https://backpacker-dotcom.github.io/Turno/`.
- **Android APK:** `com.backpacker.turno`, minSdk 24. WebView, `index.html`'i `https://turno.local/index.html` sanal adresinden assets'ten açar; açılışta (ve en az 60 sn arayla) `raw.githubusercontent.com/Backpacker-dotcom/Turno/main/index.html` indirir; içerik değiştiyse saklar ve **WebView'i hemen yeniden yükler** → **index.html push'u = herkese güncelleme**. Yayından sonraki ilk açılışta önce saklı eski kopya bir-iki saniye görünür, sonra yenisi gelir (kullanıcı bunu "düzelmemiş" sanabilir; ikinci açılışı iste). Yeniden kurulum gerekmez. Android 12+ açılışta uygulama simgesini kısa süre kendisi gösterir; WebView zemini açılış görseliyle aynı zeytin (`0xFF2F3519`).
- Yeni APK yalnızca `android.yml` değişince ya da Actions'tan elle çalıştırınca derlenir → Releases `v1.0.<run>`, `Turno.apk`.
- Native köprü (`window.Android`): `setReminders(json)`, `shareText`, `sharePdf`, `exportText`, `notificationsAllowed`, `requestNotifications`. JS tarafı geri çağrıları: `turnoBack`, `onNativeToast`, `onNativeNotif`, `onNativeExport`.

## Ana ekrana ekleme (PWA)

- Kökte `manifest.webmanifest`, `sw.js`, `icons/` (GitHub Pages bunları `/Turno/` altında sunar). Etiketler `setupPwa()` ile çalışırken eklenir (paketleyici dış `<head>`'i değiştirdiği için statik etiket kalıcı olmaz); APK içinde (`NA()` varken) çalışmaz.
- Android: manifest + servis çalışanı; `start_url` `./` — bağlantı `localStorage`'dan (`turno.portal.v1`) bulunur, tarayıcıyla depo ortaktır. iOS: manifest **verilmez** (ana ekran uygulamasının deposu ayrı; Safari o anki adresi `#p=…` ile saklar), yalnızca `apple-*` etiketleri.
- `sw.js`: yalnızca kendi kaynağımız, önce ağ, ağ yoksa son kopya (çevrimdışı açılış). Sayfa gezinmesi `no-cache` ile sorulur (GitHub Pages `max-age=600` verir). Firebase isteklerine dokunmaz.
- **Kendiliğinden güncelleme (web / ana ekran):** `build.py` şablonun özetini `BUILD` sabitine ve kökteki `version.json`'a yazar (`src/app.js`'te `__BUILD__` yer tutucusu kalır; `unpack.py` geri çevirir). Uygulama açılışta, öne gelince ve 10 dk'da bir `version.json`'a bakar; farklıysa ve açık form / gönderilmemiş değişiklik yoksa yeniden yüklenir (`checkUpdate`/`applyUpdate`, oturum başına sürüm başına bir deneme). `version.json` her push'ta `index.html` ile birlikte gitmeli. Test: `tools/test/upd_test.py`.
- Portalda ve yetkili ana ekranında kapatılabilir "ana ekrana ekle" kartı (`a2hs`, `turno.a2hs.v1`: 1 = kuruldu, 2 = kullanıcı kapattı); Chrome'da `beforeinstallprompt` ile tek dokunuş. Kısayol kaldırılırsa kart geri gelir.
- **Android açılış anı (kullanıcıyı çok uğraştırdı):** ana ekrana eklenen uygulamada Android, sayfadan önce kısa bir an **kurulum anındaki** simgeyi ve `background_color`'ı gösterir; bunlar telefonda saklanır, manifest değişince Chrome yaklaşık bir gün içinde kendisi yeniler. Hemen değişmesi için kısayol kaldırılıp yeniden eklenir. Bu adım kaldırılamaz, yalnızca simge/renk değiştirilebilir. Simge ya da `background_color` değiştirirken bunu kullanıcıya baştan söyle.
- `tools/build.py` dış sayfanın başlığını ve `og:` etiketlerini (WhatsApp önizlemesi) yazar.
- Simge: baykuş. Web/PWA `icons/owl-192/512/180.png` ve maskeli `owl-maskable-512.png` kullanır (**simge değişirse dosya adını da değiştir**: Chrome ve Google'ın WebAPK sunucusu simgeyi adresinden önbelleğe alır). APK `icons/icon-512.png` ve ön plan `icon-fg-432.png` kullanır; açılış görselinden kırpılıp üretildi. APK simgesi de aynı (`android.yml`: `drawable/ic_launcher.png` + `drawable-anydpi-v26/ic_launcher.xml` uyarlanabilir simge), bildirim simgesi baykuş silüeti.

## Veri ve bulut

- Yerel: `localStorage` → `turno.db.v1` (veri), `turno.cfg.v1` (ayar), `turno.pend.v1` (gönderilmemiş değişiklikler); portal için `turno.portal.v1`, `turno.pdb.v1`.
- Bulut: Firebase **Realtime Database** (Firestore değil), REST + `EventSource` akışı. Yol: `<url>/teams/<ekip kodu>.json[?auth=<gizli anahtar>]`.
- Her değişiklik `commit(fn)` ile yapılır → `normDb` → `diffDb` ile yol bazlı yama (`staff/<id>`, `weeks/<pzt tarihi>`, `reqs/<id>`, `dismissed`, `meta`, `ev`) → `pending` → `PATCH`. Çevrimdışıyken bekler, bağlantı gelince gönderilir.
- `ev` (ekip bildirimleri) 14 günden eskiyse atılır.
- Veritabanı şeması `db = {staff, weeks, reqs, dismissed, meta, ev}`:
  - `staff[id]`: `name, role, home (ortunc|elia|spa), start, birth, ap (devreden izin günü), status, exit{d,reason}, ord, no, pin, perm{on,locs,req,plan,submit,hire,exit,rec,rep,bal}`, kayıt dizileri `fm` (fazla mesai), `use` (E-OFF kullanımı), `debt` (devir borcu), `yl` (yıllık izin), `rap`/`rp` (rapor), `hw` (hafta tatili).
  - `weeks[pazartesi]`: Excel'den gelen (`src:'import'`, `rows`, `ov` düzeltmeler) ya da uygulamada planlanan (`cells`, `sub` onaya gönderildi, `pub` yayında).
  - `reqs[id]`: personel talepleri, `status:'bekliyor'|...`.
  - `meta`: `mail` (özet e-postası, varsayılan `ufuk.gulen@ortunc.com`), `mailOn`, `digest`.

## İş kuralları (değiştirirken dikkat)

- Lokasyonlar `LOC`: Ortunç Otel ve Elia Otel (Sabah 08–16 / Akşam 16–24 / Gece 24–08), Spa (Gündüz, tek vardiya).
- Hücre kodları (`normRaw`/`parseCell`): `HH:MM-HH:MM` çalışma; `OFF`/`H-OFF` hafta tatili; `A-OFF`/`B-OFF`/`E-OFF` → **E-OFF** (fazla mesai izni, −7,5 sa); `Y-İZİN` yıllık izin (1 gün düşer); `RAPOR`.
- Günlük norm: personel otelde **8 saat** bulunur = 7,5 sa çalışma + 0,5 sa mola (`DAY = 7,5`). Otelde kalış 8 saati ne kadar aşarsa fazla mesai, 8 saatten ne kadar erken çıkarsa o kadar alacaktan düşer (mola yapılmış sayılır). Dakikalar sayılır (08:00–14:30 → −1,5; 08:00–16:30 → +0,5).
- Fazla mesai bakiyesi (`calc`): her kayıt 1:1 alacak; **4 takvim ayı** (`EXP`, ay sonu kırpılır: 31 Eki → 28/29 Şub) içinde kullanılmazsa kalan ×1,5 ile 1:1,5'e geçer. E-OFF (7,5 sa) önce 1:1,5'ten, sonra 1:1'den, en eskiden düşer; karşılanmayan kısım 1:1 alanını **eksiye** indirir (`borc`, ekranda `b11 = p11 − borc`), yeni fazla mesai önce eksiyi kapatır (eksiye ×1,5 uygulanmaz).
- Bakiye gösterimi her yerde işaretli: `sg()` (+/−/0) ve `sgc()` (yeşil/kırmızı/gri). Ayrı "Borç" kutusu yok; eksi, 1:1 alanında görünür. Toplam = `net`.
- Çizelgeden otomatik: 7,5 saati aşan çalışma → fazla mesai; 7,5'in altındaki çalışma günü → aradaki fark "Eksik çalışma" olarak bakiyeden düşer; E-OFF hücresi → 7,5 sa düşer.
- **Haftalık off takibi (Aralık 2026):** hafta Pzt–Paz, haftada 1 H-OFF. Yayında/geçmiş bir haftada (tamamı işe giriş–çıkış içinde, 7 hücre dolu) hiç `off` yoksa `derive` → `hw` kaydı açar; tamamı Y-İZİN/RAPOR/E-OFF ile geçen hafta da sayılır (**yıllık izin hafta tatilini içermez**, Y-İZİN artık o haftada düşülmeden geçmez, her gün 1 gün düşer). Kapatma `staff[id].hwx[<pazartesi>] = {r: odendi|kullanildi|diger, t?, ud?, by, at}`; `calc().hwDue` = kapatılmamış hafta sayısı (uyarı, çıkış, raporlar bunu kullanır). Ekran: personel detayı ve portal Bakiyem'de "Haftalık off takibi" kartı (kutucuk → `openHwx` alt sayfası, yetki `rec`; portal personeli yalnızca görür; "Kapatmayı geri al" `undoHwx`). İzinlere ve saat havuzlarına karışmaz.
- **R-TATİL** (resmi tatil / dini bayram; `RT`, `BAYRAM`, `RESMİ TATİL` de okunur): `parseCell` → `type:'off'` + `rt:true`. Eksik gün sayılmaz, izinden/saatten düşmez. Haftada gerçek H-OFF varsa yalnızca resmi tatildir (kayıt yok). Haftada H-OFF yoksa hafta tatili resmi tatile denk gelmiş sayılır: "H-OFF yazılmamış" yerine haftanın ilk R-TATİL günü için tek `hw` kaydı açılır (`k:'r'+tarih`, `rt:true`); normal eksik hafta kaydının anahtarı `k` = pazartesi. `hwx` bu `k` anahtarıyla tutulur. Talep formunda yok, "önceki haftayı kopyala" taşımaz. Bayram tarihleri uygulamada yok; günü yönetici işaretler.
- Yıllık izin (`ent`/`entY`): 1–5 yıl 14 gün, 6–14 yıl 20 gün, 15+ yıl 26 gün; 18 yaş ve altı ya da 50 ve üstü en az 20 gün. Hak, işe giriş yıl dönümünde doğar.
- Deneme süresi 2 ay. İşten çıkışta `exitRows`: kalan izin, alacak 1:1 / 1:1,5, borç, ödenmemiş hafta tatili, net saat, kıdem.
- Hatırlatıcılar (`buildReminders`, 14 gün ileri, en çok 150): 09:30 bekleyen talepler, 18:00 yarının vardiyası, yıllık izne çıkış/dönüş, izin hakkı (7 gün önce ve günü), doğum günü (önceki akşam ve 09:00), ekip olayları. Ayarlar `cfg.notif.{talep,yarin,izin,dogum,ekip}`.
- `settings.json` → `expiryWarnDays` (7–60, vars. 30): süre dolumu uyarısı kaç gün önce; `portalPreview`: yönetici ekranında personel portalını önizle.

## Personel portalı ve yetkiler

- Portal linki: `PORTAL_BASE#p=<base64url {u: db url, t: ekip, s: personel id, c: pin, k?}>`. Personel kendi haftasını görür (`pTab:'haftam'`), talep gönderir; portaldan yalnızca `reqs/` ve `ev/` yazılabilir.
- Personel `perm.on` ve doğru pin'e sahipse **yönetici** sayılır (`this.mg`); `PERMS`: talep onayı, plan hazırlama, onaya gönderme, işe giriş, işten çıkış, mesai/izin kaydı, rapor, bakiye görme. Her işlem `guard(k)` ile denetlenir; `perm.locs` hangi lokasyonları yönetebileceğini sınırlar.
- Önizleme: `#onizleme` hash'i ya da `portalPreview` ayarı.
- **Portalda geçmiş (Aralık 2026):** hafta çiplerinin başında `‹ Geçmiş` ve takvim düğmesi (tarihe git) var; personel kendi **işe giriş haftasına** kadar geri gidebilir (`minW`, `pt.weeks` içinde `btn`/`date` öğeleri, `pt.jump`). Kendi eski vardiyaları `portal/<pin>/mew` aynasından gelir. Eski haftaların **ekip çizelgesi** ayrı bir arşiv aynasındadır: `pub/<meta.pubh>/{idx, staff, w/<pazartesi>}` (−4 haftadan eski yayınlanmış haftalar; o haftalarda çalışmış **ayrılan personel** ad/görev/lokasyon/giriş/çıkış tarihiyle `staff` altında, çıkış nedeni yok). Anahtar canlı aynada `pub/<meta.pub>/hk` ile duyurulur; personel istemcisi dizini bir kez, haftayı yalnızca Çizelge sekmesinde o haftaya bakınca indirir (`archInit`/`archNeed`, cihazda `turno.parch.v1`, en çok 60 hafta). Yönetici cihazı arşiv haftalarını özetleyip (`h32`, `turno.arch.v1`) yalnızca değişeni yeniden gönderir. `pubh`'yi yalnızca asıl yönetici cihazı üretir; `rotate()` onu da yeniler. **Sınır:** işe giriş tarihi kısıtı arayüzdedir; bağlantısı olan teknik biri arşivdeki daha eski haftaları (ad + vardiya saatleri) okuyabilir. Test: `tools/test/hist_test.py`.
- Test durumu: `upd_test.py` ve `pwa_test.py` eski düğme adlarını aradığı için şu an zaman aşımına düşüyor (bu değişiklikten önce de öyleydi); güncellenmeleri gerek.

## Ekranlar

Personel detayı ve portal "Bakiyem" (Aralık 2026, kullanıcının istediği sıra; "izin borcu" dili yok): 
1. **Alacak saat**: Toplam (`e11+e15`, 1:1 / 1:1,5), Kullanılan (`given`; 1:1 = `e11−b11`, 1:1,5 = `e15−p15`), Kalan (`net`; `b11` / `p15`) + ≈ gün. Mesai kayıtları `st.fmOpen` ile açılır.
2. **Alacak H-OFF**: açık gün sayısı; liste `st.hwList` ile açılır (kutucuk + sebep).
3. **Yıllık izin**: hak edilen / kullanılan / kalan (gün, birikir); `st.ylOpen` → iş yılı dönemleri (`d.ylPer`, yeniden eskiye) ve her dönemde kullanılan günler (ardışık günler birleşik), devir satırı `ap`.
4. **Genel toplam**: her kalem kendi satırında (yıllık kalan, alacak saat ÷ 7,5, açık H-OFF) + Toplam izin (gün). Altında "Tüm hareketleri göster" (`st.det`) → Raporlu + Hareketler.

Sekmeler `tab`: `pano` (bugün, uyarılar, kutlamalar), `ciz` (çizelge; `view` gün/hafta, `loc` filtresi), `talep`, `personel` (+ `staffId` detay), `more` → `rapor` (haftalık/aylık PDF, WhatsApp), `import` (Excel .xlsx, `parseGrid`), `ayar` (bulut, bildirimler, yetkiler, e-posta). Alt sayfalar `sheet`, bildirim `flash()`.

## Tasarım dili (Aralık 2026, personel ana ekranıyla başladı)

Kullanıcının isteği: uygulamalar mağaza uygulaması kadar canlı ve güzel olsun; düz "yönetim paneli" görünümü istemiyor. Referans: Gemini ile üretilen personel ana ekranı görseli.

- Renkler aynı (zeytin `--ol`, kiremit `--tc`, krem zemin). Büyük rakam ve baş harfler **Fraunces 600** (`'Fraunces',Georgia,serif`), gerisi Figtree.
- Bir ekranda tek kahraman öğe (personelde "Bugünkü vardiyan" kartı: yumuşak renk lekeleri, dalga, derin gölge). Köşeler 24–28 px, hap biçimli düğme ve çipler, yüzen alt gezinme.
- Hafta şeridi: 7 kapsül; Sabah zeytin, Akşam kiremit, Gece lacivert, H-OFF gri, Y-İZİN canlı kiremit, bugün beyaz + yeşil parlayan çerçeve.
- Hareket: girişte `tIn`/`tPop` (kademeli gecikme), halka `tRing`, bugün `tGlow`, tüm düğmelerde basınca küçülme. `prefers-reduced-motion` ile kapanır. Animasyonlar satır içi `animation:` ile verilir.
- Yeni varlık (yazı tipi) eklemek: dosyayı `src/assets/`'e koy, `src/bundle.json`'a uuid ile ekle; `build.py` pakete alır, şablonda uuid ile anılır.
- Yetkili kullanıcılar (`perm.on`, bağlantıyla giren) yönetici arayüzünü görür; kendi vardiya kartı, hafta şeridi ve bakiye kutuları "Bugün" ekranının üstünde gösterilir (`mgMe`). Kutuya dokununca kendi personel detayı açılır (`pt.goBal`).
- Yetkili ana ekranı personel ekranıyla aynı düzende: avatarlı başlık (`mgPano`, `hdr.tcol`), kahraman kart, hafta çipleri, şerit, kutular, Taleplerim, Yeni talep; altında yönetici bölümleri. Yönetici alt gezinmesi de yüzen hap.
- **Açılış ekranı:** kullanıcının verdiği baykuş görseli, kaynak `src/assets/splash.webp` (paket varlığı değil). `build.py` onu dış sayfaya `#t-splash` olarak veri-URI ile gömer; görsel ilk boyamadan itibaren görünür. Yükleyiciye iki yama yapılır (`/*t-keep*/`: belge değişirken aynı öğe yeni belgeye taşınır; `setStatus`: yalnızca hata mesajı görünür). Şablondaki `#t-splash` yer tutucudur. Uygulama açılınca ~1,2 sn sonra `.out` ile söner; JS çalışmazsa 7 sn'de CSS ile kaybolur. **T işareti kullanılmıyor**: her yerde baykuş (kullanıcı istedi). PWA `background_color` `#2f3519`.
- Henüz eski görünümde: yönetici ekranları, portalın Çizelge / Talepler / Bakiyem sekmeleri. Aynı dile taşınacak.

## Geçmiş ve raporlar

- Çizelge haftaya göre kadro kullanır (`wstaff`): o hafta çalışmış, sonradan ayrılmış personel de görünür. Nav altında `wkHead` (kaç kişi çalıştı, lokasyona göre) ve "Tarihe git" (`onWkJump`).
- Raporlar (`buildReport`): personel listesi döneme göre (`staff` = dönemde kadroda olanlar, ayrılanlar dahil). Dönemler: hafta, sonraki, ay, gecenay, yil, gecenyil, tum (kişi seçiliyse işe girişten beri), ozel (en çok 1100 gün). İçerik: vardiya, mesai, izin, **kadro** (çalışan sayısı hafta/ay bazında, giriş/çıkışlar). 62 günden uzun dönemde gruplama aylık (`bk`).
- Rapor çubukları: `bg` hex (PDF için), ekranda `sbg` CSS değişkeni (koyu temada görünür olsun diye).

## Excel içe aktarma

“Günler” satırında Pzt–Paz tarihleri; “Ortunç Otel”/“Elia Otel” blok başlıkları; isim satırında 7 hücre; altındaki görev ve lokasyon satırları okunur. `.xls` desteklenmez.

## Notlar

- **Gerçek personel verisi depoya konmaz** (depo herkese açık). `SEED` boş; uygulama boş açılır, veri cihazda ve Firebase'de durur. Testler `tools/test/fixture.py`'deki uydurma ekibi kullanır. Ekran görüntüsü, örnek ve commit mesajlarında da gerçek personel adı kullanma.

- Turno'da yapay zekâ / prompt kullanımı yok; tamamen kural tabanlı.
- Firebase kuralları README'de. Ekip kodu tahmin edilemez olmalı; mümkünse gizli anahtar + kapalı kurallar.
- **Güvenlik modeli (kimlik doğrulama yok, tahmin edilemez yol = yetki):**
  - `teams/<ekip kodu>`: tam veri. Yalnızca yönetici cihazları ve *yetkili* (`perm.on`) personelin bağlantısı bilir (eski tip link `{u,t,k,s,c}`).
  - Normal personel bağlantısı v2 `{u,s,c:pin,p:pubKey}` — ekip kodu yok (`isV2`). Okur: `pub/<meta.pubh>` (eski haftaların ekip çizelgesi arşivi, isteğe bağlı), `pub/<meta.pub>` (aktif personelin ad/görev/lokasyonu, −4…+5 hafta yayınlanmış çizelge, talepler; ayrılanın çıkış nedeni aynaya yazılmaz) ve `portal/<pin>` (`me` kendi kaydı, `mew` kendi eski haftaları). Yazar: yalnızca `portal/<pin>/out/{reqs,del,ev}`.
  - Yönetici cihazları aynaları yazar (`buildMirror`/`mirror`, kökten çok yollu PATCH, yalnızca değişen parçalar) ve outbox'ları 40 sn'de bir toplar (`pollOut`; talep temizlenir: `who` zorla o personel, `status` zorla `bekliyor`).
  - `rotate()` (Ayarlar › Güvenlik): yeni ekip kodu + yeni pub anahtarı + tüm pinler; eski yol `{moved}` olur, eski cihaz veriyi geri yüklemez.
  - Kurallar README'de (`RULES` sabiti aynısı). Kurallar eskiyse `state.mirErr==='rules'`, v2 link üretilmez, ana eşitleme çalışır.
  - Bilinen sınırlar: yetkili kullanıcı ekip kodunu bilir (tam erişim); personel kendi aynasını ve `pub` aynasını bozabilir (yalnızca görüntü, sonraki açılışta yeniden yazılır); yazma koruması için Firebase Auth gerekir.
  - Test: `tools/test/fakefb.py` (sahte RTDB) + `tools/test/sec_test.py` ile uçtan uca denenir.
- E-posta bildirimleri formsubmit.co üzerinden gider (adres ilk kullanımda onay ister).
- Hesaplar bilgilendirme amaçlı; resmi bordro ve SGK kayıtları esastır.
