# Sabah raporu

Günaydın! Plan baştan sona bitti: `docs/PLAN.md` içindeki bütün maddeler işaretli, son `npm run build` hatasız ve her faz ayrı bir commit olarak duruyor.

## Siteyi açmak

```bash
npm install        # ilk seferde
npm run dev        # http://localhost:5173
npm run build      # dist/ klasörüne üretim çıktısı
npm run preview    # dist/'i yerelde sunar (http://localhost:4173)
```

Faydalı adresler:
- `?lang=tr`: Türkçe (seçim tarayıcıda da hatırlanıyor).
- `#lincoln` gibi bir durak adı o durağa, `#/telecaster` gibi bir obje adı da doğrudan o objenin yakın planına gider.
- `?debug`: OrbitControls, lil-gui (ışık ayarları, dawn değeri) ve FPS göstergesi. "print" düğmeleri seçilen değerleri koda yapıştırılabilir şekilde konsola yazar.
- `npm run shots -- <önek>`: bütün durakların ekran görüntüsünü `docs/screenshots/<önek>-<durak>.png` olarak alır (`--mobile`, `--only intro,code`, `--positions 11` seçenekleri var).

## Neler yapıldı

1. **İskelet:** Vite + TypeScript + Three.js; sabit canvas ve önünde HTML durakları; kaydırmaya bağlı CatmullRom kamera yolu (duvar değişirken odanın ortasına çekilip dönüyor); sağda zaman çizelgesi; EN/TR.
2. **Oda ve ışık:** 7×6 m oda; sıcak kırık beyaz sıva, balıksırtı parke (CC0 dokular); pencere ve gece şehir silueti; ray spotları; masa lambası; tek `dawn` değeriyle gece → mavi saat → gün doğumu.
3. **Kâğıt objeler:** Fotoğraf çerçeveleri, akor kâğıtları, öğrenci kimliği, mesai kartları, isim kartı, uçuş defteri, baskı ipi, kontakt baskı, Avrupa haritası (Natural Earth'ten çizildi), biletler ve ilk kod ekranı. Hepsi CanvasTexture ile kodla çizildi.
4. **Fiziksel objeler:** Telecaster ve stand, trampet ve bagetler, paraşüt kanadı (kodla), kask, önlük, bahşiş kavanozu, fotoğraf makinesi, tırmanış ayakkabıları, raket, sörf tahtası, wetsuit, eski HP laptop, MacBook, masa, lamba, sandalye. Liste ve lisanslar `ASSETS.md` içinde.
5. **Belge stilleri:** Her durağın metni o döneme ait bir belge gibi görünüyor: defter sayfası, terminal, tab kâğıdı, öğrenci kimliği, uçuş defteri, mesai kartı, film kenarı, biniş kartı, sörf kampı bilekliği, kod editörü.
6. **Etkileşimler:** İkon çubuğu ve dokunmatik "Zoom in on…" listesi; tıklayınca yakınlaşma; `#/obje` adresi; Esc/Done ile geri dönüş; sürükleyerek etrafa bakma. Gitar telleri (tıkla ve sürükle), trampet, kanat dalgası ve rüzgâr, bozuk paralar, deklanşör ve flaş, harita kartpostalları, baskıların büyütülmesi, dalgalar, lamba anahtarı. Bütün sesler Web Audio ile sentezleniyor (varsayılan kapalı).
7. **Açılış ve kapanış:** Gerçek yüzdeli yükleme ekranı, sonunda lamba titreyerek yanıyor. Son durakta güneş doğuyor ve kamera tavanı kaldırıp odayı tepeden gösteriyor. İletişim bağlantıları ve "Credits" bölümü (CC BY yazarları) son durakta.
8. **Mobil, performans, erişilebilirlik, SEO:** Uyarlanabilir kalite, shader'ların önceden derlenmesi, OG görseli, Twitter card, JSON-LD, robots/sitemap. Lighthouse Accessibility, Best Practices ve SEO puanları 100.
9. **Son kontrol:** Otomatik QA'da 11 durak, 26 yakınlaştırma, EN/TR, ses, `#/obje` bağlantısı, `?debug`, azaltılmış hareket ve klavye gezintisi test edildi; konsol hatası ve kırık istek yok.

## Sonradan eklenenler

- **Eşyaları ele al:** Bir objeye tıklamak ona yaklaşır. İkinci tıklama ya da alttaki ana düğme onu ele alır. Esc ya da "Put it back" bırakır.
  - **Fotoğraf makinesi** (`src/tools/camera-tool.ts`): makine ekranın sağ altında, elinde durur. Arka ekranında canlı görüntü var.
    - Makinenin üstündeki gerçek deklanşöre tıklayarak çek.
    - Sol kadran W, sağ kadran T; ▶ düğmesi oynatma; kızak flaş.
    - Tekerlek ya da iki parmakla zoom yap, sürükleyerek bak, WASD ile yürü.
    - Oynatmada Save ile JPEG indir.
  - **Bagetler** (`src/tools/drum-tool.ts`): trampete tıklayarak çal. Ortası, kenarı ve jantı farklı ses verir. F/J/D/K tuşlarıyla da çalınır. Tempo ölçülür.
  - **Raket** (`src/tools/racket-tool.ts`): topu raketle havada tut, sektirme sayacı ve rekor tutulur.
- **Bilgisayarlar** (`src/computer.ts`): laptoplardan birine yaklaşıp "Use the computer"a bas.
  - Eski HP'de çalışan bir Python kabuğu var (`print("Hello, world!")`, değişkenler, hesap) ve notes.txt.
  - MacBook'ta:
    - Terminal: `help`, `cat about.txt`, `play`, `lamp`…
    - Notes ve Music (Am–F–C–G).
    - Photos: makineyle çektiğin kareler burada görünür.
    - Contact.
- **Akor kâğıdı** Am–F–C–G'yi çalıyor.
- **Gramofon ve plaklar** (`src/music.ts`, `src/objects/records.ts`, `src/content/records.ts`):
  - Bartın duvarında küçük bir dolabın üstünde gramofon, yanındaki rafta 4 plak. Kılıfların ön yüzü `public/musics/covers/` içindeki resimler; plağın kâğıt etiketinde de aynı resim var.
  - Plaklar sürükle-bırakla taşınıyor (fare ya da parmakla). Raftaki bir plağı tutup sürükleyince kamera geri çekiliyor, raf ve gramofon birlikte görünüyor. Plağı gramofonun üstüne bırakınca tablaya oturuyor, tabla dönmeye başlıyor, iğne sesi ve hafif cızırtıyla şarkı çalıyor. Tabladaki plağı tutunca müzik duruyor; rafa bırakırsan plak kalkıyor, başka bir yere bırakırsan tablaya geri dönüp kaldığı yerden çalıyor. Boşluğa bırakılan raf plağı rafına geri dönüyor. Plağa sadece tıklamak bir şey yapmıyor; altta "Drag a record onto the gramophone" ipucu çıkıyor.
  - Klavyeyle gezenler için plak düğmeleri ve "Take the record off" hâlâ var ama gizli; Tab ile üstlerine gelince görünüyorlar.
  - Müzik siteyi gezerken çalmaya devam ediyor. Header'da küçük bir çalar beliriyor: dönen plak simgesi (tıklayınca gramofona götürür), duraklat/çal, sonraki plak. Telefonda sadece plak simgesi ve duraklat/çal var, header'ın altında duruyor.
  - Şarkı bitince sıradaki plak kendiliğinden konuyor. "Take the record off" plağı rafa geri koyar. Telefonun kilit ekranı ve klavyedeki medya tuşları da çalışıyor (Media Session).
  - Plak koymak sesi açıyor; "Sound off" müziği de duraklatıyor, ses tekrar açılınca kaldığı yerden devam ediyor. Kask takılıyken müzik de boğuklaşıyor.
  - Dört plak da çalıyor (John Mayer – In Your Atmosphere sonradan eklendi). Şarkı dosyası eksik bir plak konursa "This record has no song yet" diyor. Yeni plak eklemek ya da adını değiştirmek için `src/content/records.ts`.
- **Yamaç paraşütü** (`src/tools/wing-tool.ts`):
  - "Fly the wing" ile kanat tavandan iner, yerde şişer ve önünde yaklaşık 45° yukarıda uçar. Rüzgâr pencereden gelir.
  - Esintiler kanadı yana iter. Fareyi sağa sola oynatarak (A/D, telefonda ekranın bir yarısına basılı tutarak) frenlerle geri getirirsin. Fazla yatarsa kanat çöker; "Inflate" ile yeniden şişer.
  - Birkaç saniye dengede kalınca ayakların yerden birkaç santim kesilir ve vario öter. Süre ve rekor tutulur.
- **Kask** (`src/helmet.ts`): "Put on the helmet" ile kaskı takarsın. Ekranda vizör çerçevesi belirir, sesler boğuklaşır. Odada dolaşırken takılı kalır; "Take off the helmet" ile çıkar.
- **Uçuş defteri** (`src/flightlog.ts`): yakın planda 1–8 numaralı düğmeler ya da defterdeki bir satır o uçuşun irtifa grafiğini çizer, tırmanışta vario öter. Grafikler defterdeki süre ve irtifadan üretiliyor, gerçek kayıt değil. Defterin satırları da benim yazdığım geçici örnekler; kendi uçuşlarınla `src/objects/logbook.ts` içindeki `FLIGHT_ROWS` listesini değiştirebilirsin. İlk satır (yer çalışması) seni kanadı uçurmaya davet ediyor.
- **Kahve:** Masadaki kupada kahve ve hafif buhar var. Tıklayınca ya da "Take a sip" ile bir yudum alınıyor, bitince kupa yeniden doluyor.
- Trampetin yakın planı artık standı aşağıdan değil, derisini yukarıdan gösteriyor; bagetler oradan tıklanabiliyor.
- Giriş ipucu dokunmatik cihazlarda ayrı bir metinle ("Tap…") gösteriliyor.
- Filigranlı geçici Dubrovnik fotoğrafı, Commons'tan CC0 bir fotoğrafla değiştirildi.
- Ekran görüntüleri: `docs/screenshots/hold-*.png`, `extra-*.png`.
- Tenis raketi artık duvarın içine girmiyor.
- Objelere tıklama düzeltildi: paraşüt kanadının ipleri tıklamaları yakalıyordu.

## Kararlar

Bütün kararlar tek satırlık maddeler halinde [DECISIONS.md](DECISIONS.md) içinde, faz faz.

## TODO

- Kask (`public/models/helmet.glb`) fotogrametri taraması. Pürüzlü iç kenarlar görünmesin diye kask artık arkası dönük asılı (PLUSMAX logosu görünüyor). Sketchfab'da daha iyi bir yamaç paraşütü kaskı yok.
- Wetsuit modeli sade; tebeşir torbası kodla yapıldı. Sketchfab'da yeniden arandı, uygun aday çıkmadı (tek "chalk bag" sonucu bir çizgi film karakterinin peluşu).
- Fotoğraf makinesi X-S10 değil, X-T2 modeli. Sketchfab'da X-S10 yok; X-T20/X-T30 modelleri 0,5–1 milyon üçgen ve bu modelden daha uzak.

## Revize edilmesi önerilen asset'ler

`ASSETS.md` içinde "TODO" ile işaretli olanlar:
- `helmet.glb`: Fotogrametri taraması, iç kenarları pürüzlü.
- `camera.glb`: X-T2 (X-S10 modeli bulunamadı).
- Tebeşir torbası: Kodla yapıldı.
- `wetsuit.glb`: Düşük poligon.
- Paraşüt kanadı kodla çizildi. Kendi kanadının renklerini `createWing()` (`src/objects/props.ts`) içinde değiştirebilirsin.
- Sesler sentez. Kendi kayıtların için `public/sounds/README.md` dosyasına bak.

## Fotoğraflar

15 fotoğrafın hepsi geçici (CC0). Hangi dosyanın nerede göründüğü ve hangi en-boy oranının beklendiği [PHOTOS.md](PHOTOS.md) içinde yazıyor. Bir dosyayı aynı isimle (`public/photos/<durak>/<slot>.jpg`) kendi fotoğrafınla değiştirmen yeterli. İstersen `src/content/photos.ts` içinde alt metni düzeltip `placeholder: false` yapabilirsin.

## Ekran görüntüleri

`docs/screenshots/`:
- Her fazın kareleri `<faz>-<durak>.png` adıyla duruyor.
- Son halin kareleri `final-<durak>.png` adlı. Tepeden görünüm `final-finale.png`, Türkçe mobil kareler de `final-*-mobile.png`.

## Yayın (GitHub Pages)

- Site https://keremkt.github.io/ adresinde yayında. Kaynak: https://github.com/keremkt/keremkt.github.io (herkese açık).
- `main` dalına her push'ta GitHub Actions siteyi derleyip yayınlıyor (`.github/workflows/deploy.yml`). Güncellemek için: commit at, sonra `git push` yap. Bir-iki dakika içinde site güncellenir. Durumu depodaki Actions sekmesinden görebilirsin.
- Canlı site bozuk görünürse (3D oda açılmıyor, şarkılar ya da modeller 404 veriyor): GitHub'ın eski "daldan yayınla" yöntemi ham kaynağı yayınlamış olabilir. İlk gün depo açılırken bir kez böyle oldu. Depoda Actions → "Deploy to GitHub Pages" → "Run workflow" ile yeniden yayınla (ya da `gh workflow run deploy.yml`). Pages ayarında kaynak "GitHub Actions" olmalı.
- Commit e-postaları GitHub'ın no-reply adresine çevrildi ve bu projede `user.email` o adrese ayarlandı. Yerelde duran `backup-before-email-rewrite` dalında eski Gmail adresli commit'ler var; GitHub'a gönderilmedi. İstemezsen `git branch -D backup-before-email-rewrite` ile silebilirsin.
- `keremkaratas.dev` alan adını alırsan: `index.html`, `public/robots.txt` ve `public/sitemap.xml` içindeki `https://keremkt.github.io/` adreslerini değiştir. `public/CNAME` dosyasına alan adını yaz; ardından depo ayarlarındaki Pages bölümünden alan adını ekle.

## Yayına alma için öneriler

- **Şarkıların telif hakkı:** `public/musics/` içindeki şarkılar ve kapaklar sanatçılara/plak şirketlerine ait. Site yerelde çalışırken sorun yok; ama yayına alınca herkes bu mp3'leri indirebilir, bu da telif ihlali sayılabilir. Yayından önce ya izinli/lisanslı müzik koy ya da kısa bir önizleme kullan.

1. `npm run build`, ardından `dist/` klasörünü statik bir sunucuya (Netlify, Vercel, Cloudflare Pages, GitHub Pages) yükle. Backend gerekmiyor.
2. Sunucuda gzip/brotli sıkıştırmayı aç (yaklaşık 1.2 MB tasarruf). `assets/` için uzun süreli önbellek (`Cache-Control: immutable`) kullan.
3. Alan adını `keremkaratas.dev` olarak bağla. Canonical, OG ve sitemap adresleri buna göre yazıldı.
4. Yayından sonra OG önizlemesini bir paylaşım hata ayıklayıcısıyla (LinkedIn Post Inspector vb.) kontrol et.
5. Kendi fotoğraflarını koyduktan sonra istersen WebP'ye çevir (Lighthouse "modern image formats" önerisi).

## Lighthouse (Faz 8)

`vite preview` üzerinde, Lighthouse 12 ve yerel Chrome ile ölçüldü (sıkıştırma yok; yayındaki sunucu gzip/brotli yaparsa ~1.2 MB daha az iner).

| Profil | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|
| Mobil (4× CPU yavaşlatma, yavaş 4G) | 35 | 100 | 100 | 100 |
| Masaüstü | 18 | 100 | 100 | 100 |

Notlar:
- Performans puanını düşüren şey, tam ekran WebGL sahnesinin ana iş parçacığındaki yükü (TBT). fka.dev gibi 3D sitelerde de durum aynı. Yükleme sırasında artık kare çizilmiyor ve bütün shader'lar ile dokular yükleme ekranı açıkken hazırlanıyor.
- Lighthouse masaüstünde `body` için 0.35 CLS raporluyor; gerçek Chrome'da PerformanceObserver ile ölçülen CLS ≈ 0.002 (yazı tipi değişimi).
- Önemli düzeltme: lambalar/güneş açılıp kapanırken `light.visible` değişiyordu ve bu her seferinde tüm shader'ları yeniden derletiyordu (gün doğumunda ~7 sn donma). Artık ışıklar sahnede kalıyor, sadece yoğunlukları değişiyor; ilk kare 7064 ms → 123 ms.
- Fotoğraflar JPEG bırakıldı (kendi fotoğraflarını aynı isimle koyabilmen için). Yayında WebP/AVIF'e çevirmek ~1.2 MB kazandırır.
