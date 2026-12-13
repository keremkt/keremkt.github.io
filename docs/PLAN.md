# Yapım planı

Bu planı baştan sona, sırayla uygula. Her fazın sonunda şunları yap:
1. `npm run build` hatasız geçsin.
2. Playwright ile her durağın ekran görüntüsünü al ve `docs/screenshots/<faz>-<durak>.png` olarak kaydet. Görüntülere bak; sorun varsa düzelt.
3. Anlamlı bir mesajla git commit at.
4. Bu dosyada fazın maddelerini `[x]` olarak işaretle.

Kurallar için `CLAUDE.md`'ye, içerik için `docs/STORY.md`'ye bak. Başladıktan sonra soru sorma; kararlarını `docs/DECISIONS.md`'ye yaz.

---

## Faz 1: İskelet

- [x] Vite + TypeScript + Three.js projesini kur; git deposu yoksa başlat; `.gitignore` ekle.
- [x] Basit oda: 4 duvar, zemin ve tavan (şimdilik düz gri malzeme). Duvar 4'te bir pencere boşluğu.
- [x] STORY.md'deki 11 durağın her biri için doğru duvarda, doğru konumda gri yer tutucu kutular.
- [x] Sabit `#scene` canvas'ı ve her durak için `<section class="stop">`. Metinler `src/content/en.ts` ve `tr.ts` dosyalarından gelsin.
- [x] CLAUDE.md'deki "Kamera hareketi" kurallarına göre kamera yolu: her durakta o durağın objelerine yakın bir poz; aynı duvarda yana kayma; duvar değişirken geri çekilip dönerek yeni duvara yaklaşma; yumuşak eğri ve damping.
- [x] Sağda zaman çizelgesi; sol üstte site adı, Sound düğmesi ve EN/TR düğmesi (dil değiştirme çalışsın).
- [x] `?debug` modu: OrbitControls, lil-gui, FPS, kamera pozlarını konsola yazdırma.
- [x] `docs/MORNING.md` ve `docs/DECISIONS.md` dosyalarını oluştur.

## Faz 2: Oda ve ışık

- [x] Duvarlar, ahşap parke, tavan ve süpürgelik için CC0 PBR dokular (Poly Haven / ambientCG).
- [x] Pencere çerçevesi, camı ve pencere kenarı. Pencereden dışarısı görünsün (gece şehir ışıkları → şafak gökyüzü; basit tutulabilir).
- [x] Objelerin duracağı yerlere duvar rafları, çiviler, askılar, bir mantar pano.
- [x] Köşeye çalışma masası, sandalye ve masa lambası.
- [x] Işık: CC0 HDR ortam ışığı (düşük yoğunluk), gölge düşüren sıcak masa lambası, ACES tone mapping.
- [x] `dawn` ışık hikâyesi: gece → mavi şafak → altın gün doğumu; son durakta güneş ışığı pencereden odaya girip duvarlara vuruyor.
- [x] Kullanılan her doku ve HDR'ı `ASSETS.md`'ye yaz.

## Faz 3: Kâğıt objeler ve geçici fotoğraflar

- [x] STORY.md'deki tüm kâğıt/düz objeleri düz geometri + CanvasTexture ile yap: fotoğraf çerçeveleri, isim kartı ve mesai kartları, akor kâğıtları, öğrenci kimliği ve yaka kartı, uçuş defteri, kontakt baskı, ipe mandallarla asılı baskılar, Avrupa haritası (raptiyeler ve kırmızı iple rota), tren biletleri ve biniş kartları, eski laptopun ekranındaki kod.
- [x] Kâğıtlar gerçekçi görünsün: hafif kıvrım, kenar gölgesi, kâğıt dokusu, raptiye/bant/mandal detayları.
- [x] Her fotoğraf alanına uygun, lisansı serbest geçici bir fotoğraf indir (ör. Paris için Paris, Bartın için Karadeniz kıyısı, Lincoln için White Mountains, Münster için Münster).
- [x] `public/photos/<durak>/<slot>.jpg` yapısını, `src/content/photos.ts` manifestini ve `docs/PHOTOS.md` listesini CLAUDE.md'de anlatıldığı gibi kur. Aynı isimle değiştirilen dosya sitede başka bir değişiklik gerekmeden görünsün.

## Faz 4: Fiziksel objeler

- [x] Duvar 1: Fender Telecaster ve gitar sehpası, gitar kablosu, kapo ve penalar, çakıl kavanozu, eski HP laptop.
- [x] Duvar 2: bateri ya da pratik pedi ve bagetler, yamaç paraşütü kanadı (tavandan sarkan), kask, kanat çantası, iş önlüğü, bahşiş kavanozu (içinde dolarlar).
- [x] Duvar 3: Fujifilm X-S10 ve hafıza kartı, Alman çikolatası, şehir magnetleri, tırmanış ayakkabısı ve tebeşir torbası, Wilson tenis raketi, soft-top sörf tahtası (odadaki en büyük obje), wetsuit.
- [x] Köşe: MacBook Pro, kahve kupası (masa ve lamba Faz 2'de varsa iyileştir).
- [x] Her obje için CLAUDE.md'deki asset kurallarına göre CC0 model bul, kendin seç, indir, GLB'ye çevir, optimize et, doğru ölçek ve konumda yerleştir, `ASSETS.md`'ye yaz.
- [x] Duvar 4'e kesinlikle obje koyma.
- [x] İlk yükleme boyutunu ölç; 15 MB'ın üstündeyse en ağır dosyaları küçült.

## Faz 5: Yazı kutularının belge stilleri

- [x] STORY.md'deki her durağın "Belge" alanına göre yazı kutusunu tasarla: kareli defter + el yazısı, terminal, akor/tab kâğıdı, öğrenci kimliği, uçuş defteri, isim kartı + mesai kartı, kontakt baskı, biniş kartı/tren bileti, sörf bilekliği/gelgit tablosu, modern kod editörü. Son durak (future) belge değil; sade ve aydınlık.
- [x] Metin her zaman okunaklı olsun; EN ve TR metinler sığsın; 375px genişlikte de düzgün dursun. El yazısı fontlarını sadece başlıklarda ve kısa yerlerde kullan.

## Faz 6: Yakınlaştırma, etkileşimler ve ses

- [x] Üstte o duraktaki objelerin ikon çubuğu; ikona tıklama veya objeye çift tıklama kamerayı objeye yaklaştırsın; adres `#/obje-adi`; Esc veya "Done" ile geri dönüş. Dokunmatik cihazlar için "Zoom in on…" açılır listesi.
- [x] Fareyle sürükleyerek sınırlı açıyla etrafa bakma.
- [x] STORY.md'deki tüm "Etkileşim" maddeleri (gitar telleri, davul, bahşiş kavanozu, deklanşör, haritadaki şehirler, sörf tahtası, paraşüt kanadı, lamba vb.).
- [x] Ses varsayılan kapalı; geçici sesler Web Audio ile sentez; `public/sounds/` altında sonradan kendi kayıtlarımla değiştirilebilir yapı.

## Faz 7: Açılış ve kapanış

- [ ] Yükleme ekranı: LoadingManager yüzdesi, sade bir ilerleme çubuğu ve "Turning on the lamp…" gibi kısa bir metin. Yükleme bitince lamba yanıyor ve oda beliriyor.
- [ ] Final: son durakta güneş tamamen doğuyor; ardından kamera yavaşça yukarı çekilip odayı tepeden gösteriyor (üç dolu duvar, bir boş duvar).
- [ ] Son durakta STORY.md'deki bağlantılar (GitHub, Instagram, LinkedIn, e-posta). "Skip to contact" bağlantısı buraya gelsin.

## Faz 8: Mobil, performans, erişilebilirlik, SEO

- [ ] Mobil: dokunmatik kontroller, devicePixelRatio sınırı, küçük gölge haritası, düşük FPS'de kalite düşürme; 375px genişlikte metinler okunaklı.
- [ ] `prefers-reduced-motion`, klavyeyle gezinme, aria-label'lar.
- [ ] SEO: title, description, Open Graph görseli (odanın güzel bir karesinden 1200×630), Twitter card, canonical, Person JSON-LD (STORY.md'deki bağlantılarla).
- [ ] Lighthouse çalıştır (mümkünse); sonuçları `docs/MORNING.md`'ye yaz.

## Faz 9: Son kontrol ve sabah raporu

- [ ] Siteyi baştan sona gez: bütün duraklar, EN/TR, ses açık/kapalı, yakınlaştırmalar, `?debug`. Bulduğun hataları düzelt.
- [ ] Son ekran görüntülerini `docs/screenshots/final-<durak>.png` olarak kaydet.
- [ ] `docs/MORNING.md`'yi tamamla: yapılanlar, `npm run dev` ile nasıl açılacağı, alınan kararlar (DECISIONS.md'ye bağlantı), TODO'lar, revize edilmesi önerilen asset'ler, değiştirilmesi gereken geçici fotoğraflar (PHOTOS.md'ye bağlantı) ve yayına alma için önerilen adımlar.
- [ ] Son commit. `git status` temiz olsun.
