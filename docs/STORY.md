# Hikâye ve içerik

Bu dosya sitenin içerikle ilgili tek doğru kaynağı. Metinler ilk taslak; Kerem düzenleyebilir.

Her durakta şu alanlar var:
- **Rail:** sağdaki zaman çizelgesinde görünen kısa ad
- **Belge:** yazı kutusunun görünümü
- **Sahnede:** o noktada odada duran objeler
- **Etkileşim:** tıklanınca ne olacağı
- **EN / TR:** sitede görünecek metinler

---

## 1. `intro`: Bartın (Duvar 1)

- **Rail:** Bartın
- **Belge:** Kareli okul defteri sayfası, mavi tükenmez kalemle el yazısı görünümü
- **Sahnede:** Karadeniz fotoğrafı olan ahşap çerçeve; rafta bir kavanoz deniz çakılı; küçük bir dolabın üstünde gramofon, yanındaki rafta plaklar
- **Etkileşim:** Çakıl kavanozuna tıklayınca hafif dalga sesi. Raftan bir plak seçilince plak gramofona uçuyor ve şarkı çalıyor; müzik sitede gezinirken çalmaya devam ediyor (header'daki küçük çalardan duraklatılır ya da sonraki plağa geçilir). Plaklar ve şarkılar: `src/content/records.ts`

**EN**
> # Hi, I'm Kerem.
> I'm a developer based in Ankara, Turkey, focused on mobile and web development.
>
> This room holds the things I've done so far. Three of its walls are full. The fourth is still empty.
>
> It starts in Bartın, a small town on the Black Sea coast, where I was born.
>
> *Scroll to walk around the room. Drag to look around. Click an object to zoom in.*

**TR**
> # Merhaba, ben Kerem.
> Ankara'da yaşayan, mobil ve web programlamaya odaklanan bir yazılım geliştiriciyim.
>
> Bu oda şimdiye kadar yaptıklarımı saklıyor. Üç duvarı dolu. Dördüncüsü hâlâ boş.
>
> Hikâye, doğduğum yerde, Karadeniz kıyısındaki Bartın'da başlıyor.
>
> *Odada dolaşmak için kaydır. Etrafa bakmak için sürükle. Yakınlaşmak için bir objeye tıkla.*

---

## 2. `code`: İlk kod (Duvar 1)

- **Yıl:** 2018
- **Rail:** First code / İlk kod
- **Belge:** Terminal penceresi
- **Sahnede:** Rafta eski bir HP laptop. Ekranında (CanvasTexture) ilk kod: `print("Hello, world!")`
- **Etkileşim:** Laptopa tıklayınca ekrandaki kod harf harf yazılıyor

**EN**
> ## 9th grade.
> I wrote my first lines of code and something clicked. I've been building things on computers ever since.

**TR**
> ## 9. sınıf.
> İlk kod satırlarımı yazdım ve bir şey yerine oturdu. O günden beri bilgisayarda bir şeyler yapıyorum.

---

## 3. `guitar`: Gitar (Duvar 1)

- **Yıl:** High school / Lise (2018–2022)
- **Rail:** Guitar / Gitar
- **Belge:** Elle yazılmış akor ve tab kâğıdı
- **Sahnede:** Sehpasında, duvara yaslı Fender Telecaster elektro gitar; yanında sarılı bir gitar kablosu. Üstündeki mantar panoda akor kâğıtları, rafta kapo ve penalar.
- **Etkileşim:** Tellere tıklayınca nota çalıyor, sürükleyince tellere vurulmuş gibi akor çalıyor (geçici ses: temiz elektro gitar tonunda Karplus-Strong; sonra Kerem'in kendi kaydı)

**EN**
> ## Then the guitar.
> In high school I fell for the guitar. Music is still my biggest passion.

**TR**
> ## Sonra gitar.
> Lisede gitara tutuldum. Müzik hâlâ en büyük tutkum.

---

## 4. `ankara`: Ankara (Duvar 2)

- **Yıl:** 2024
- **Rail:** Ankara
- **Belge:** Öğrenci kimlik kartı. Gerçek üniversite logosu kullanma; sade ve uydurma bir tasarım olsun.
- **Sahnede:** Mantar panoda öğrenci kimliği ve bir çalışan yaka kartı; köşede küçük bir bateri ya da pratik pedi; üstünde bagetler
- **Etkileşim:** Bagetlere ya da davula tıklayınca kısa bir davul vuruşu

**EN**
> ## Then Ankara.
> - **2024:** Moved to Ankara at 19 to study Computer Education and Instructional Technology at Ankara University.
> - **2024:** Started learning the drums. I never got very good, but I can still play a little.
> - **2024–now:** Working part-time on Ankara University's websites.

**TR**
> ## Sonra Ankara.
> - **2024:** 19 yaşında, Ankara Üniversitesi'nde Bilgisayar ve Öğretim Teknolojileri Eğitimi okumak için Ankara'ya geldim.
> - **2024:** Bateri öğrenmeye başladım. Çok ilerletemedim ama hâlâ biraz çalabiliyorum.
> - **2024–bugün:** Ankara Üniversitesi'nin web sitelerinde kısmi zamanlı çalışıyorum.

---

## 5. `sky`: Yamaç paraşütü (Duvar 2)

- **Yıl:** 2024
- **Rail:** Paragliding / Yamaç paraşütü
- **Belge:** Uçuş kayıt defteri. Tarih, kalkış yeri, süre ve irtifa sütunları; birkaç örnek satır.
- **Sahnede:** Tavandan duvara doğru sarkan bir yamaç paraşütü kanadı; askıda kask; yerde katlanmış kanat çantası; rafta uçuş defteri
- **Etkileşim:** Kanada tıklayınca kumaş hafifçe dalgalanıyor ve rüzgâr sesi geliyor

**EN**
> ## Then the sky.
> Ankara has no sea, so I went up instead. I started paragliding with the university club.

**TR**
> ## Sonra gökyüzü.
> Ankara'nın denizi yok, ben de yukarı çıktım. Üniversitenin topluluğuyla yamaç paraşütüne başladım.

---

## 6. `lincoln`: Lincoln, NH (Duvar 2)

- **Yıl:** Summer 2025 / 2025 yazı
- **Rail:** Lincoln, NH
- **Belge:** Çalışan isim kartı ("KEREM") ve delgili mesai kartı
- **Sahnede:** Çivide asılı iş önlüğü ve isim kartı; içi dolar dolu bir bahşiş kavanozu; çerçeveli bir White Mountains fotoğrafı; panoda mesai kartları
- **Etkileşim:** Kavanoza tıklayınca bozuk para şıngırtısı

**EN**
> ## Then America.
> After my first year, I went to Lincoln, New Hampshire on Work and Travel. Housekeeper, busser, houseman, cook. I did a bit of everything.
>
> Every dollar had a plan: Europe.

**TR**
> ## Sonra Amerika.
> İlk yılın sonunda Work and Travel ile Lincoln, New Hampshire'a gittim. Housekeeping, busser, houseman, aşçı. Biraz her şeyi yaptım.
>
> Kazandığım her doların bir planı vardı: Avrupa.

---

## 7. `camera`: Fotoğraf makinesi (Duvar 3)

- **Yıl:** 2026
- **Rail:** Camera / Fotoğraf makinesi
- **Belge:** Kontakt baskı. Küçük kareler, bazıları kırmızı kalemle işaretlenmiş.
- **Sahnede:** Rafta Fujifilm X-S10 fotoğraf makinesi; ipe mandallarla asılı baskılar (düğün ve yolculuk fotoğrafları); yanında bir hafıza kartı
- **Etkileşim:** Makineye tıklayınca deklanşör sesi ve kısa bir flaş; ipteki baskılara tıklayınca fotoğraf büyüyor

**EN**
> ## Then a camera.
> Before Erasmus I bought a camera. I wanted new hobbies that excite me, and a way to keep my memories.
>
> Two months later, I was the photographer at my friends' wedding.

**TR**
> ## Sonra bir fotoğraf makinesi.
> Erasmus'tan önce bir fotoğraf makinesi aldım. Beni heyecanlandıran yeni hobiler denemek ve anılarımı saklamak istiyordum.
>
> İki ay sonra arkadaşlarımın düğün fotoğrafçısıydım.

---

## 8. `munster`: Münster ve yolculuklar (Duvar 3)

- **Yıl:** April 2026 / Nisan 2026
- **Rail:** Münster
- **Belge:** Biniş kartları ve tren biletleri
- **Sahnede:**
  - Avrupa haritası, raptiyeler ve kırmızı iple rota: Münster → Paris, Dubrovnik, Bari, Roma, Napoli, Barselona → San Vicente
  - Rafta Alman çikolatası, tren biletleri ve şehir magnetleri
  - Yerde tırmanış ayakkabısı ve tebeşir torbası; duvara yaslı Wilson tenis raketi
- **Etkileşim:** Haritada bir şehre tıklayınca o şehrin fotoğrafı kartpostal gibi dönerek açılıyor

**EN**
> ## Then Münster.
> In April 2026 I moved to Münster, Germany for Erasmus. From there: Paris, Dubrovnik, Bari, Rome, Naples, Barcelona, and more.
>
> I tried new sports too: bouldering, tennis, and surfing. It was the best time of my life.

**TR**
> ## Sonra Münster.
> Nisan 2026'da Erasmus için Almanya'da Münster'e gittim. Oradan Paris, Dubrovnik, Bari, Roma, Napoli, Barselona ve daha fazlası.
>
> Yeni sporlar da denedim: bouldering, tenis ve sörf. Hayatımın en güzel zamanıydı.

---

## 9. `surf`: San Vicente (Duvar 3)

- **Yıl:** Summer 2026 / 2026 yazı
- **Rail:** San Vicente
- **Belge:** Sörf kampı bilekliği ve gelgit tablosu
- **Sahnede:** Duvara yaslı sörf tahtası (odadaki en büyük obje; sörf kamplarında kullanılan tipik soft-top/köpük tahta, üstünde wax izleri); askıda kurumaya bırakılmış wetsuit
- **Etkileşim:** Tahtaya tıklayınca dalga sesi

**EN**
> ## Then the ocean.
> At the end of Erasmus I went to a surf camp in San Vicente, Spain. Born on the Black Sea, catching waves on the Atlantic. Unbelievable.

**TR**
> ## Sonra okyanus.
> Erasmus'un sonunda İspanya'da San Vicente'de bir sörf kampına gittim. Karadeniz'de doğdum, Atlantik'te dalga yakaladım. İnanılmazdı.

---

## 10. `now`: Şimdi (köşe, duvar 3 ile 4 arası)

- **Yıl:** Now / Bugün
- **Rail:** Now / Şimdi
- **Belge:** Modern, koyu temalı bir kod editörü
- **Sahnede:** Çalışma masası; bugünkü laptop (MacBook Pro); kahve kupası; masa lambası (gece sahnesinin ana ışığı bu lamba). Masa boş duvara bakıyor.
- **Etkileşim:** Lambaya tıklayınca açılıp kapanıyor

**EN**
> ## Now.
> I'm back home in Ankara, focused on software again, mainly mobile and web development. My goal: get really good at what I do, and turn the freedom I've had so far into much more of it.

**TR**
> ## Şimdi.
> Ankara'ya, evime döndüm ve yeniden yazılıma, özellikle mobil ve web programlamaya odaklandım. Hedefim: işimde gerçekten iyi olmak ve şimdiye kadar sahip olduğum özgürlüğü katlamak.

---

## 11. `future`: Boş duvar (Duvar 4)

- **Rail:** Next / Sonra
- **Belge:** Yok. Sade, aydınlık, boş bir sayfa hissi.
- **Sahnede:** Hiçbir obje yok. Sadece pencere, gün doğumu ve duvarda iki üç boş çivi.
- **Final:** Güneş doğup ışık odaya dolduktan sonra kamera yavaşça yukarı çekilir ve odayı tepeden gösterir: üç dolu duvar, bir boş duvar, içeri dolan güneş.

**EN**
> ## This wall is still empty.
> I don't know what comes next. But looking back at these memories makes me hopeful about what's ahead.
>
> **Get in touch:** GitHub · Instagram · LinkedIn · Email

**TR**
> ## Bu duvar hâlâ boş.
> İleride ne olacak bilmiyorum. Ama geriye baktığımda güzel anılarımın olması beni geleceğe karşı umutlu yapıyor.
>
> **Bana ulaş:** GitHub · Instagram · LinkedIn · E-posta

---

## Eşyalarım (asset ararken bunlara benzeyen modeller seç)

Modeli bilinmeyen eşyalar için türüne uygun, gerçekçi ve sade bir model seç. Kerem site bitince revize verecek.

| Eşya | Marka / model | Not |
|---|---|---|
| Elektro gitar | Fender Telecaster | Renk serbest; klasik bir Telecaster görünümü |
| Fotoğraf makinesi | Fujifilm X-S10 | Bulunamazsa benzer, aynasız, retro görünümlü bir Fujifilm tarzı makine |
| Lisedeki eski laptop | HP | Model serbest; 2018 civarı sıradan bir HP laptop görünümü |
| Bugünkü laptop | MacBook Pro | Gümüş ya da uzay grisi |
| Tenis raketi | Wilson | Model serbest |
| Sörf tahtası | Bilinmiyor | Sörf kamplarında kullanılan soft-top (köpük) tahta, yaklaşık 8 feet |
| Yamaç paraşütü kanadı ve kask | Bilinmiyor | Renkli bir kanat, standart yamaç paraşütü kaskı |
| Bateri / bagetler | Bilinmiyor | Küçük bir bateri ya da pratik pedi + baget |
| Tırmanış ayakkabısı | Bilinmiyor | Sıradan bir bouldering ayakkabısı + tebeşir torbası |

## Bağlantılar

| Platform | Adres |
|---|---|
| GitHub | https://github.com/keremkt |
| Instagram | https://instagram.com/keremktas |
| LinkedIn | https://www.linkedin.com/in/kerem-karatas/ |
| E-posta | keremkaratas888@gmail.com (sayfada düz metin olarak durmasın, JS ile birleştirilsin) |
