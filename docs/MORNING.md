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

- **Fotoğraf makinesi modu:** Kamera durağında makineye tıkla ya da yakın plandaki "Pick up the camera" düğmesine bas. Oda, makinenin arka ekranından görünür (`src/camera-mode.ts`, `src/styles/camera.css`).
  - Sürükleyerek nişan al. Zoom için tekerlek, iki parmak ya da W/T düğmeleri (16–120 mm).
  - WASD ile yürü.
  - Boşluk tuşu ya da deklanşörle çek. Karanlıkta flaş otomatik patlar.
  - ▶ ile çektiklerine bak, "Save" ile JPEG indir.
  - Esc makineyi bırakır.
  - Ekran görüntüleri: `final-camera-mode*.png`, `final-camera-playback.png`.
- Tenis raketi artık duvarın içine girmiyor.
- Objelere tıklama düzeltildi: paraşüt kanadının ipleri tıklamaları yakalıyordu.

## Kararlar

Bütün kararlar tek satırlık maddeler halinde [DECISIONS.md](DECISIONS.md) içinde, faz faz.

## TODO

- Geçici Dubrovnik fotoğrafının (`public/photos/munster/dubrovnik.jpg`) köşesinde küçük bir filigran var; kendi fotoğrafınla değiştirirken düzelecek.
- Kask (`public/models/helmet.glb`) fotogrametri taraması; iç kenarları pürüzlü. Daha iyi bir model bulunabilir.
- Wetsuit modeli sade; tebeşir torbası kodla yapıldı. İkisi için de daha iyi model bulunabilir.
- Fotoğraf makinesi X-S10 değil, X-T2 modeli.
- Giriş metnindeki "Drag to look around. Click an object to zoom in." ipucu dokunmatik cihazlarda da aynı; istersen "Tap" diye ayrı bir metin eklenebilir.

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

## Yayına alma için öneriler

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
