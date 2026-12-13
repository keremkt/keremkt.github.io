# keremkaratas.dev

Kerem Karataş'ın kişisel sitesi ve portföyü. Hayat hikâyem, gerçekçi ve sıcak ışıklı bir 3D odada anlatılıyor.

Ziyaretçi odanın içinde dolaşıyor. Kaydırdıkça kamera odada hareket ediyor ve duvarlardaki eşyalara tek tek yaklaşıyor. Üç duvar anılarla dolu. Dördüncü duvar boş, çünkü hayatım devam ediyor; odanın tek penceresi o duvarda. Site gece başlıyor, sonda o pencereden güneş doğuyor: Anıları aydınlatan ışık gelecekten geliyor.

- Hikâye, duraklar, metinler (EN/TR), objeler, eşyalarımın modelleri ve bağlantılar: `docs/STORY.md`. İçerikle ilgili tek doğru kaynak bu dosya.
- Yapılacak işler ve sıraları: `docs/PLAN.md`. Bitirdiğin maddeyi orada `[x]` olarak işaretle.
- İlham: fka.dev. Teknik yaklaşım aynı; fark şu: masa yerine oda var ve fiziksel eşyalar için hazır CC0 modeller kullanılıyor.

## Gece modu (otonom çalışma)

Bu proje çoğunlukla ben uyurken, gözetimsiz çalıştırılacak. Bu yüzden:

- **Soru sadece en başta.** İşe başlamadan önce bütün sorularını tek seferde sor. Ben cevapladıktan ve çalışma başladıktan sonra bana hiçbir şey sorma, onay bekleme, "devam edeyim mi?" deme.
- **Kararı sen ver.** Belirsiz bir durumda en makul seçeneği seç, devam et ve kararı tek satırla `docs/DECISIONS.md` dosyasına yaz.
- **Takılırsan durma.** Bir şey çalışmazsa en fazla 3 farklı yol dene. Yine olmazsa en basit çalışan çözümü kullan, `docs/MORNING.md` içindeki "TODO" listesine yaz ve sıradaki işe geç.
- **Sırayı koru.** `docs/PLAN.md`'yi baştan sona sırayla uygula. Her fazın sonunda: `npm run build` hatasız geçmeli, ekran görüntüleri alınmalı, git commit atılmalı ve PLAN.md'de madde işaretlenmeli.
- **Güvenli kal.** Sadece bu proje klasöründe çalış. `curl | bash` gibi indirip doğrudan çalıştırma yapma. `git reset --hard`, `git clean` ya da force push gibi yıkıcı komutlar kullanma. Hiçbir yere deploy etme, push etme, hesap açma.
- **Bitirince rapor yaz.** Plan bitince `docs/MORNING.md` dosyasını tamamla: neler yapıldı, siteyi nasıl çalıştıracağım, aldığın kararlar, TODO'lar, revize edilmesi gerekebilecek asset'ler ve ekran görüntülerinin yeri.

## Teknik mimari (fka.dev ile aynı yaklaşım)

- Vite + TypeScript + Three.js. Framework yok (React, Vue, R3F vb. kullanma).
- `index.html` içinde sabit (`position: fixed`) tek bir `<canvas id="scene">`. Önünde normal HTML: `<main>` içinde her durak için bir `<section class="stop" id="...">`. Bu bölümler sayfaya kaydırma yüksekliği verir.
- **Kamera hareketi:** Kaydırma ilerlemesi kamerayı yönetir. Kamera sadece dönmez, odada yer değiştirir:
  - Her durağın kendi kamera pozu (position + target) var ve bu poz o durağın objelerine yakın.
  - Aynı duvardaki duraklar arasında kamera duvar boyunca yana kayar.
  - Bir duvardan diğerine geçerken kamera önce geri çekilip odanın ortasına doğru gelir, dönerek yeni duvara yönelir, sonra o duvara yaklaşır.
  - Yol, pozlardan ve ara noktalardan geçen yumuşak bir eğriyle (ör. CatmullRom) hesaplanır. Kamera kaydırmayı hafif gecikmeyle (damping) takip eder; ani sıçrama olmaz.
- Metinler, menüler ve zaman çizelgesi HTML/CSS'te kalır. Three.js sadece `#scene` canvas'ında çalışır.
- Dosya düzeni:
  - `src/main.ts`: giriş, kaydırma, dil, UI bağlantıları
  - `src/scene/`: renderer, kamera ve kamera yolu, ışık, oda (`room.ts`, `lighting.ts`, `camera-path.ts`)
  - `src/objects/`: her obje kendi dosyasında, `THREE.Group` döndüren bir fonksiyon olarak
  - `src/content/en.ts` ve `src/content/tr.ts`: tüm metinler, ikisinde de aynı anahtarlar
  - `src/content/photos.ts`: fotoğraf manifesti
  - `src/styles/`: genel CSS ve her durağın "belge" stili
  - `public/models/`, `public/textures/`, `public/hdr/`, `public/photos/<durak>/`, `public/sounds/`

## Görsel stil

- Gerçekçi PBR, sıcak ve loş. Oda tonu koyu (#0d0c0b civarı), lamba ışığı sıcak (#ffd9a6 civarı).
- ACES Filmic tone mapping, sRGB çıktı, yumuşak gölgeler, düşük yoğunlukta HDR ortam ışığı.
- Low-poly, stilize ya da çizgi film tarzı modelleri KARIŞTIRMA. Her şey aynı gerçekçi dünyaya ait görünmeli.
- Işık hikâyesi kaydırmaya bağlı tek bir `dawn` değeriyle (0–1) yönetilir:
  - Başta gece: sıcak masa lambası, pencereden soğuk sokak lambası ışığı.
  - Kaydırdıkça pencerede mavi şafak, ardından altın gün doğumu.
  - Son durakta güneş ışığı pencereden bütün odaya yayılır.

## Oda düzeni

- **Duvar 1** (kamera başlangıçta buna bakar): Bartın, ilk kod, gitar
- **Duvar 2:** Ankara/BÖTE, bateri, yamaç paraşütü, Lincoln NH
- **Duvar 3:** fotoğraf makinesi, Münster/Erasmus, gezi haritası, sporlar, sörf tahtası
- **Köşe** (duvar 3 ile 4 arası): bugünkü çalışma masası
- **Duvar 4:** BOŞ. Sadece pencere ve birkaç boş çivi var. Buraya asla obje koyma.

Eşyalar duvara yaslı, raflarda, askılarda ya da duvarda asılı durur. Detaylar `docs/STORY.md` içinde.

## Asset kuralları

- **Asset'leri sen seç, onay bekleme.** Ben site bittikten sonra revize vereceğim. Seçtiğin her asset'i `ASSETS.md`'ye yaz ki sonra kolayca değiştirebileyim.
- **Kâğıt ve düz objeler** (fotoğraf çerçeveleri, biletler, harita, öğrenci kimliği, isim kartı, mesai kartı, akor kâğıdı, uçuş defteri, kontakt baskı) model DEĞİL. Düz geometri ve `CanvasTexture` ile kodla çiz (fka.dev'in yöntemi).
- **Fiziksel eşyalar** (gitar, bateri, kask, fotoğraf makinesi, sörf tahtası, raket, laptop, lamba, raflar, mobilya) için önce CC0 model ara. Sıra: Poly Haven (API), sonra diğer CC0 kaynaklar. CC-BY lisanslı bir model kullanırsan yazarını credits'e ekle. Lisansı belirsiz asset kullanma.
- Kişisel eşyalarımın marka ve modelleri `docs/STORY.md` içindeki tabloda. Onlara mümkün olduğunca benzeyen modelleri seç.
- Uygun model bulunamazsa önce benzerini bul ve düzenle (renk, ölçek, malzeme). Son çare olarak kodla basit ama gerçekçi malzemeli bir versiyon yap ve `ASSETS.md` içinde "TODO: daha iyi model" diye işaretle.
- Her asset için `ASSETS.md`'ye şunları yaz: dosya adı, kaynak URL, yazar, lisans, yapılan değişiklik.
- Modelleri GLB'ye çevir ve gltf-transform ile optimize et. Dokular en fazla 2048px, küçük objelerde 1024px olsun. İlk yükleme için hedef 15 MB'ın altı.
- Duvar ve zemin dokuları ile HDR: CC0 (Poly Haven, ambientCG).

## Fotoğraflar (şimdilik geçici)

- Her fotoğraf alanına uygun, lisansı serbest geçici bir fotoğraf koy (Wikimedia Commons'tan public domain/CC0, Unsplash ya da Pexels). Yüzleri belirgin insan fotoğraflarından kaçın.
- Dosya yolu: `public/photos/<durak>/<slot>.jpg`. `src/content/photos.ts` içinde her slot için şunlar olsun: dosya yolu, EN/TR alt metni, `placeholder: true`, kaynak ve lisans.
- `docs/PHOTOS.md` dosyası her slotu listelesin: ne tür bir fotoğraf olmalı, en-boy oranı, sahnede nerede görünüyor. Ben bir dosyayı aynı isimde kendi fotoğrafımla değiştirdiğimde sitede de değişmeli; başka hiçbir şeye dokunmam gerekmemeli.

## Dil

- Ana dil İngilizce, Türkçe seçenek.
- Header'da EN/TR düğmesi olsun. Seçim tarayıcıda hatırlansın, `?lang=tr` çalışsın, `<html lang>` güncellensin.
- Tüm metinler `src/content/` içinde olsun. HTML'e metin gömme.

## Ses

- Varsayılan KAPALI. Header'da "Sound off / Sound on" düğmesi olsun.
- Geçici sesler Web Audio ile sentezlensin (elektro gitar teli için Karplus-Strong, deklanşör, bozuk para vb.) ya da CC0 kayıt kullanılsın. Sonra kendi kayıtlarımla değiştireceğim; `public/sounds/` içinde anlamlı isimler kullan.

## UI (fka.dev'deki gibi)

- Sol üst: "keremkaratas.dev", Sound düğmesi, EN/TR düğmesi.
- Sağda dikey zaman çizelgesi: her durak için yıl ve kısa ad. Aktif durak vurgulu, tıklanınca o durağa gider.
- Üstte, o duraktaki yakınlaştırılabilir objelerin ikon çubuğu. İkona tıklama ya da objeye çift tıklama kamerayı objeye yaklaştırır. Adres `#/obje-adi` olur. Esc ya da "Done" ile geri dönülür.
- Fareyi sürükleyerek sınırlı bir açıyla etrafa bakılabilir.
- Yükleme ekranında LoadingManager yüzdesi ve odaya uygun kısa bir metin ("Turning on the lamp…").
- Her durağın yazı kutusu, o döneme ait bir "belge" gibi görünür (`docs/STORY.md` içindeki "Belge" alanı).
- "Skip to contact" bağlantısı olsun. Dokunmatik cihazlarda ikon çubuğu ve bir "Zoom in on…" açılır listesi yedek olarak çalışsın.
- E-posta adresi sayfanın HTML'inde düz metin olarak durmasın; spam botlarına karşı JavaScript ile birleştirilerek gösterilsin.

## Kalite kuralları

- Her fazdan sonra `npm run build` hatasız geçmeli.
- `?debug` adresiyle OrbitControls, lil-gui ve FPS göstergesi açılsın. Bu mod kamera pozlarını ve ışıkları ayarlamak için. Seçilen değerleri koda kopyalanabilecek şekilde konsola yazdır.
- Görsel bir değişiklikten sonra Playwright ile ekran görüntüsü al, sonucu kendin kontrol et ve sorun varsa düzelt. Her fazın sonunda her durağın ekran görüntüsünü `docs/screenshots/` altına kaydet (`<faz>-<durak>.png`).
- Mobil: devicePixelRatio en fazla 1.5, daha küçük gölge haritası. FPS düşükse gölgeleri kapat.
- `prefers-reduced-motion` açıksa kamera geçişleri kısa ya da anında olsun.
- Erişilebilirlik: Tüm metinler HTML'de olsun, düğmelerde aria-label bulunsun, site klavyeyle gezilebilsin.
- SEO: title, description, Open Graph (1200×630 görsel), Twitter card, canonical `https://keremkaratas.dev/`, schema.org Person JSON-LD.
- Her faz bitince anlamlı bir mesajla git commit at.

## Kapsam dışı (şimdilik)

- Proje vitrini yok. Son durakta sadece GitHub, Instagram, LinkedIn ve e-posta bağlantıları olacak.
- Analytics, çerez banner'ı ve backend yok.
- Deploy yok. Yayına almayı ben sonra yapacağım.
