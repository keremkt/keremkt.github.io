# Kararlar

## Başlangıçta Kerem'in verdiği cevaplar (2026-12-13)

- **Modeller:** Sketchfab kullanılabilir. Token `SKETCHFAB_API_TOKEN` ortam değişkeninde; hiçbir dosyaya yazılmaz, koda gömülmez, commit edilmez, ekrana yazdırılmaz. Sadece CC0 ve CC-BY indirilir; CC-BY yazarları credits'e eklenir. Sketchfab'de de iyi model yoksa Blender'da script ile modellenir ve ASSETS.md'de "TODO: daha iyi model" diye işaretlenir.
- **Bartın durağı:** Zaman çizelgesinde yıl yok, sadece "Bartın".
- **E-posta:** STORY.md'deki adres doğru.
- **Öncelik:** Sırayı koru ve bütün fazları bitir; ama hiçbir şey gelişigüzel olmasın, kalite çıtası yüksek.
- **Oda:** Sıcak kırık beyaz sıva duvarlar (gün doğumu ışığı duvarlarda net görünmeli). Pencereden genel bir gece şehir silueti. Ton ve his referansı: fka.dev.
- **Fotoğraflar:** Hepsi geçici; Kerem sonra değiştirecek.
- **Lincoln işyerleri:** Riverwalk Resort, Rhythm Tap & Grill, Pemi Public House. Logo kullanılmaz; sade, uydurma tasarım. İsim kartında "KEREM" ve Riverwalk Resort; panoda her işyeri için bir delgili mesai kartı.

## Claude'un kararları

- Commit'ler mevcut `master` dalına atılır.
- Ekran görüntüleri Playwright + sistemdeki Chrome (GPU açık) ile alınır.
- Fontlar self-host edilir ve Türkçe karakter (ş, ğ, ı, İ) desteği olanlardan seçilir.
- Final kuş bakışı sahnede tavan gizlenir.
- Sesler önce `public/sounds/` altındaki dosyaya bakar, yoksa Web Audio ile sentezlenir.
- Oda ölçüsü 7 m × 6 m × 3 m. Duvar 1 kuzey (kamera başta buna bakar), duvar 2 doğu, duvar 3 güney, duvar 4 batı (pencere). Masa güneybatı köşesinde. Tüm konumlar `src/scene/layout.ts` içinde.
- Kamera yolu kaydırmayı "durak" biriminde okur (0 = intro, 10 = future, 11 = tepeden görünüm). Duvar değiştirirken `x.5` ara noktalarında oda ortasına çekilir. Duraklarda kamera kısa bir süre durur (dwell), aralarda yumuşak geçiş yapar.
- Yazı kutusu masaüstünde solda, mobilde altta; kamera projeksiyonu `setViewOffset` ile kaydırılarak obje boş alana yerleştirilir (zoom ve finalde ortalanır).
- Sahne/three.js `THREE.Timer` kullanıyor (Clock kullanımdan kalktı); three r187'de PCFSoftShadowMap kaldırıldığı için PCFShadowMap + shadow.radius kullanılır.
- Ekran görüntüleri entegre GPU (Intel Arc, ANGLE D3D11) ile headless Chrome'da alınır: `npm run shots -- <önek>`.
- Ses tercihi her ziyarette kapalı başlar (kaydedilmez); dil tercihi localStorage'da saklanır.
- Gece ışığı: masa lambası tek başına 7 m'lik odayı aydınlatamadığı için tavana ray spotları eklendi; her durağın anılarına sıcak, loş bir spot düşüyor. Gün doğdukça spotlar %45 kısılıyor.
- Pencere dışı: HDR yerine procedural shader (gece şehir ışıkları → mavi saat → altın gün doğumu, güneş diski pencerede görünür). Hafif ve gün ışığı geçişini tek `dawn` değeriyle yönetmek kolay.
- Masa duvar 4'e yaslı değil, köşede ve uzun kenarı duvar 4'e paralel; oturan kişi boş duvara/pencereye bakıyor. Duvar 4'e asılı hiçbir şey yok (sadece 3 boş çivi).
- Şafak eğrisi: duvar 1–2 gece, duvar 3'te mavi saat, "now" durağında altın saatin başı (lamba hâlâ belirgin), boş duvarda tam gün doğumu.
- Güneş fiziksel yönden bağımsız olarak batı penceresinden giriyor (oda pusulası hikâye için önemsiz).
- Faz 3: Kâğıt objeler ortak bir yardımcıdan (`src/objects/paper.ts`) türüyor: kâğıt dokusu, sadece dışa doğru kıvrım/dalga (yüzeye gömülmesin), yumuşak temas gölgesi, raptiye/bant/mandal.
- Faz 3: Avrupa haritası, Natural Earth (kamu malı) verisinden `scripts/render-map.mjs` ile çizildi; raptiye konumları `src/objects/map-data.ts`'e otomatik yazılıyor. Haritada rota dışında Ankara'ya beyaz "ev" raptiyesi kondu.
- Faz 3: Öğrenci kimliği ve personel kartı uydurma tasarım; gerçek logo yok. Yüz yerine silüet kullanıldı, öğrenci numarası maskeli.
- Faz 3: Eski laptop ekranı 2018 dönemine uygun Windows 10 + Python 3.6 IDLE görünümünde; `type(t)` ile harf harf yazma Faz 6'da tıklamaya bağlanacak.
- Faz 3: Lincoln mesai kartları her işyeri için bir tane (Riverwalk Resort, Rhythm Tap & Grill, Pemi Public House); isim kartında "KEREM" ve Riverwalk Resort yazıyor. Saatler ve tarihler temsili.
- Faz 3: Uçuş defteri satırları, biletlerdeki uçuş/tren numaraları temsili; gerçek bilgilerle `src/objects/logbook.ts` ve `tickets.ts` içinden değiştirilebilir.
- Faz 3: Kâğıt yazıları için Caveat (el yazısı), JetBrains Mono, Special Elite (daktilo) fontları Fontsource ile site içinde barındırılıyor (OFL).
- Faz 3: Mantar panolar gerçek ölçülü kâğıtlara göre küçültüldü (akor 0,74×0,5 m, kimlik 0,6×0,44 m).
- Faz 4: Poly Haven'da uygun eşya modeli yoktu; tüm fiziksel eşyalar Sketchfab'den yalnızca CC0/CC BY lisanslı modellerden seçildi. CC BY yazarları ASSETS.md'de ve `src/content/credits.ts`'te (sitede credits olarak gösterilecek).
- Faz 4: X-S10 modeli bulunamadı; en yakın retro Fujifilm gövdesi (X-T2) kullanıldı.
- Faz 4: Trampet modeli eğik ve bagetlere gömülüydü; trampet ve sehpası kodla (PBR) yapıldı, bagetler model.
- Faz 4: Yamaç paraşütü kanadı için uygun model yoktu; hücreli kanat profili, ipler ve kayışlarla kodla yapıldı. Kumaşın ışık geçirmesi hafif bir emissive ile taklit edildi.
- Faz 4: Sörf tahtası modeli soft-top oranlarına esnetildi ve malzemesi kodda çizilen köpük güverte + kaygan alt yüzle değiştirildi.
- Faz 4: İlk yükleme 15 MB altında tutmak için HDR 512 px'e, kask %20'ye sadeleştirildi; ölçülen ilk yükleme ≈ 13,9 MB (sıkıştırmasız).
- Faz 4: Gitar, Ankara, yamaç paraşütü, Lincoln, Münster ve sörf duraklarının kamera pozları yeni objelere göre yeniden kadrajlandı.
- Faz 5: Belge kutularındaki dekoratif yazılar (terminal başlığı, biniş kartı, mesai kartı saatleri, gelgit tablosu vb.) `src/content/*.ts` içinde `doc.label` / `doc.meta` olarak duruyor; ekran okuyuculardan gizli (aria-hidden), asıl metin HTML'de.
- Faz 5: El yazısı (Caveat) ve daktilo (Special Elite) fontları sadece başlık ve etiketlerde; gövde metni her zaman Inter veya JetBrains Mono.
- Faz 5: Mobilde (≤899 px) yalnızca aktif durağın belgesi ekranın altına sabitleniyor ve duraklar arasında yumuşak geçişle değişiyor; sticky konumlama mobil tarayıcı çubuklarıyla tutarsızdı.

## Faz 6
- Tek tıklama objeye yaklaştırır ve etkileşimini çalıştırır (çift tıklama da yaklaştırır); fka.dev'deki gibi iki adım beklemek mobilde zahmetliydi.
- Yakınlaştırma pozu objenin sınır kutusundan ve duvar normalinden hesaplanıyor; standı/askısı olan objeler için `TIGHT` katsayısı var (`src/interact.ts`).
- Kaydırma 60px'ten fazla değişirse yakınlaştırma kendiliğinden kapanır; adres `#/obje` ↔ `#durak` arasında `replaceState` ile güncellenir (geri tuşu geçmişini kirletmemek için).
- Sürükleyerek bakma ±0.38 rad yatay, ±0.22 rad dikey; bırakınca yumuşakça kompozisyona döner. Gitarda yakınken sürükleme tellere vurur (strum).
- Haritadaki şehirler hem pinlere tıklayarak hem de alttaki şehir düğmeleriyle açılır (klavye/dokunmatik için); kartpostal tıklayınca döner.
- Sesler tamamen sentez (Karplus-Strong gitar, gürültü tabanlı trampet/rüzgâr/dalga, metalik bozuk para, deklanşör). `public/sounds/` + `SOUND_FILES` ile kayıtla değiştirilir.
- Tebeşir torbası modeli yakın planda kötü göründüğü için kodla yeniden yapıldı; tırmanış ayakkabısı tabanı yere oturacak şekilde döndürüldü, ikinci tek yana devrik.
- Ayakkabı modeli tabanı düz olacak şekilde X'te 0.35 rad döndürüldü.

## Faz 7
- Yükleme ekranı: gerçek LoadingManager yüzdesi (geri gitmez); indirmeler bittikten sonra yerleştirme için %96'ya kadar yavaşça ilerler. Bitince lamba hafifçe titreyerek yanar ve pozlama 2.2 sn'de açılır.
- "Enter the room" düğmesi kullanılmadı; fka.dev gibi yükleme bitince oda kendiliğinden beliriyor.
- Finalde tavan, ray spotları ve tavana asılı paraşüt kanadı tepeden görünümde gizleniyor (kesit görünümü mantığı), böylece duvar 2 kapanmıyor.
- Finalde görünüm kaydırması kalıyor: oda son belgenin yanında duruyor, altında değil. Dikey ekranlarda kamera en-boy oranına göre daha yükseğe çıkıyor.
- CC BY model yazarları son duraktaki iletişim bağlantılarının altında, açılır "Credits" bölümünde listeleniyor.
- "Skip to contact" son durağa kaydırıp odağı ilk iletişim bağlantısına veriyor.

## Faz 8
- "Küçük ekran" eşiği kısa kenar < 500 px'e indi (önce 700'dü ve 1200×630 gibi masaüstü pencerelerde spot ışıklarını kapatıyordu). Spot ışıkları artık her cihazda var (gölgesiz).
- Uyarlanabilir kalite: 2 ardışık 2 sn'lik pencerede FPS < 38 olursa önce piksel oranı 0.5 düşer, sonra gölgeler kapanır, en son piksel oranı 0.75 olur. Kalite bir ziyaret içinde geri yükselmez.
- Işıklar `visible` ile gizlenmiyor (shader yeniden derlemesi); karanlık ışığın sadece gölge haritası güncellenmiyor.
- Yükleme ekranı açıkken sahne çizilmiyor; `compileAsync` + `initTexture` ile her şey önceden hazırlanıyor.
- OG görseli (`public/og.jpg`) son durağın gün doğumu karesinden üretildi, üzerine isim yazıldı. JSON-LD Person'da e-posta yok (spam koruması), sadece sameAs bağlantıları.
- `robots.txt` ve `sitemap.xml` (EN/TR hreflang) eklendi.
- Ses ve dil düğmelerinin aria-label'ları görünen metinle başlıyor (WCAG "label in name").

## Sonradan düzeltilen
- Objelere tıklama: Raycaster çizgileri varsayılan 1 m toleransla test ediyordu, paraşüt kanadının askı ipleri bu yüzden pek çok tıklamayı yakalıyordu. Tolerans 4 mm yapıldı, çizgiler ve gizli objeler tıklamada yok sayılıyor.
- Tenis raketi duvarın 5.6 cm içine giriyordu; tabanı duvardan 14.5 cm öne alındı, başı duvara yaslanıyor.

## Eşyaları ele alma (makine, bagetler, raket) ve bilgisayarlar
- Tam ekran makine arkası arayüzü kaldırıldı. Ortak bir "ele alma" katmanı (`src/hold.ts`) var: hikâye kamerası durur, araç kamerayı ve girdiyi yönetir. Üstte küçük bir çubuk (başlık, durum, erişilebilir düğmeler), solda "Put it back" bulunur. Esc bırakır.
- İlk tıklama objeye yaklaşır, ikinci tıklama (ya da yakın plandaki ana düğme) ele alır. Böylece yanlışlıkla mod değişmez.
- Fotoğraf makinesi: 3D model ekranın sağ altında elde tutulur. Arka LCD, lens kamerasından canlı görüntü gösterir (render-to-texture, 600×400, HalfFloat + MSAA). HUD ayrı bir CanvasTexture'da.
  - Model X-T2 olduğu için gerçek düğmeler kullanıldı: deklanşör düğmesi (enstantane kadranının üstü) çeker; sol kadran W, sağ kadranlar T; ekranın yanındaki düğme oynatma; kızak flaş; küçük kadran ızgara. Düğmeler basılınca 1,2 mm iner. Üzerlerinde küçük etiketler var.
  - Klavye, tekerlek, iki parmak ve çubuktaki düğmeler yedek olarak çalışır.
  - Çekim, lens kamerasıyla tam çözünürlükte bir kare çizip kopyalar (en fazla 2400 px genişlik). Ardından normal görünüm aynı karede yeniden çizilir, titreme olmaz.
  - Flaş tepe değeri 11'den 1,3'e indi: yakın duvarı beyaza boğuyordu.
- Bagetler: trampetin üstündeki iki baget modelinden kopya yapıldı, orijinaller gizlendi. Bagetler imleci takip eder. Tıklayınca sıradaki el vurur; ses uç yere değince 45 ms sonra çalar.
  - Ortaya vurmak dolgun, kenara vurmak tiz, janta (yarıçapın %94'ünden dışarısı) vurmak "rim click" sesi verir.
  - Klavyede F/J sol/sağ, D/K jant. Son vuruşlardan tempo (BPM) hesaplanır.
- Raket: oyuncu odanın ortasında durur. Raket, önündeki dikey bir düzlemde imleci takip eder; teller yukarı bakar, görülsün diye 24° öne eğiktir. 2.5D fizik kullanılıyor:
  - Yerçekimi gerçeğin %62'si.
  - Raket yüzü bir doğru parçası. Yana hareket yüzü eğer, böylece top yönlendirilebilir.
  - Her vuruşta en az 2,4 m/s, en fazla 3 m/s yukarı hız verilir; top hep görünür kalır.
  - Rekor localStorage'da tutulur (`kk-keepy-best`).
- Bilgisayarlar: kamera ekranın tam önüne gelir. Küçük bir HTML masaüstü, ekranın dört köşesinden hesaplanan `matrix3d` homografisiyle 3D ekranın üstüne oturtulur; her karede güncellenir. Tıklanabilir ve klavyeyle yazılabilir. Telefonda masaüstü 600 px genişliğinde, yazılar büyük kalsın diye.
  - Eski HP: 2018 havasında, markasız bir masaüstü. Gerçek bir mini Python kabuğu var: print, değişken, aritmetik, string birleştirme, hata mesajları, `import this`, `help`, `exit()`. Bir de notes.txt.
  - MacBook: markasız bir masaüstü (logo yerine nokta). Uygulamalar:
    - Terminal: help, ls, cat, whoami, photos, contact, play, lamp, date, clear, exit.
    - Notes, Photos (makineyle çekilen kareler burada görünür), Music (Am–F–C–G) ve Contact (e-posta yine JS ile birleştiriliyor).
  - Metinler `src/content/computers.ts` içinde (EN/TR). Hikâyede olmayan bir bilgi eklenmedi.
- Akor kâğıdı artık STORY'deki ilerlemeyi çalıyor: Am–F–C–G.
- Sahne kamerası yakın planlar arasında artık süzülüyor (override pozu yumuşatıldı). Bir aracı bırakınca kamera 0,7 sn'de hikâyeye geri kayar.

## Kalan TODO'lar
- Sketchfab'da yeniden arandı (CC0/CC-BY, indirilebilir): X-S10, yamaç paraşütü kaskı, wetsuit, tebeşir torbası. Uygun yeni aday çıkmadı; mevcutlar kaldı. Tebeşir torbası adayı telifli bir karakter peluşuydu, kask adayı sarı bir iş kaskıydı.
- Kask 2,3 rad döndürüldü: taramanın pürüzlü açık yüzü yerine temiz kabuk ve logo görünüyor.
- Kupa: kahve yüzeyi (koyu, parlak disk) ve 5 buhar sprite'ı eklendi. Işık eklenmedi. Yakın plan kadrajı artık sadece mesh'lerden hesaplanıyor; sprite'lar ve kahve yüzeyi (`userData.noBounds`) hesaba girmiyor.
- Trampet için özel yakın plan pozu: derinin 12 cm altına bakan, 0,95 m önden ve 0,5 m yukarıdan bir kamera. Uzun stand yüzünden otomatik kadraj trampeti ekranın tepesine itiyordu.
- Giriş ipucunun fare ve dokunmatik için iki sürümü var. `.is-touch` sınıfına göre biri gösteriliyor.
- Dubrovnik: Commons'taki `Dubrovnik-Sea.jpg` (fjaka, CC0) 4:3 kırpıldı.

## Yamaç paraşütü: yer çalışması, kask, uçuş defteri
- Yer çalışması bir sarkaç modeli: θ yana yatış, φ rüzgâr yönünde geriye düşme. Tepe noktası gerçekteki gibi kararsız (2,1·sinθ). Frenler ±3,2, sönüm 1,7.
- Esintiler 1,8–4,4 sn arayla geliyor. Uçtukça sertleşiyor: 60 sn'de en yüksek seviyeye çıkıyor.
- |θ| > 0,95 rad olursa kanat yattığı tarafa ve yere çöküyor.
- İp boyu 2,2 m. Pilot pencerenin önünde (x = -3); rüzgâr pencereden geliyor. Kanat yaklaşık 45° yukarıda, önde uçuyor. İlk denemede kanat tam tepedeydi ve ekranı kaplıyordu.
- Tavana asan ipler uçarken gizleniyor. Kanadın kendi ipleri modelden geliyor; tutuculardan ellere uzanan ipler ve kırmızı fren ipleri her karede çiziliyor. Fren çekilince o el 16 cm iniyor.
- 3 sn dengede kalınca pilot en fazla 32 cm yükseliyor. Vario bipinin hızı ve perdesi tırmanışa bağlı. Sesler sentez: `vario`, `gust`, `inflate`.
- Kask: model gizleniyor; CSS'le bir vizör çiziliyor (kenar karartması, siperlik, yansıma). Ana ses zincirine bir lowpass eklendi; kask takılıyken 900 Hz'e iniyor. Arayüz vizörün üstünde kalıyor. Kask, çıkarılana kadar takılı kalıyor.
- Uçuş defteri: grafikler defterdeki süre ve en yüksek irtifadan, uçuşa göre sabit tohumlu bir rastgele yürüyüşle üretiliyor (termik, süzülüş, iniş). 6,5 sn'de çiziliyor.
  - Defterdeki satıra tıklama dokunun UV koordinatından satırı buluyor.
  - Overlay açılırken önceki görünüm kapatılıyor. Yeni görünüm overlay açıldıktan sonra kaydediliyor; yoksa animasyonu hemen duruyordu.
- Fren okları (◀ ▶) basılı tutulduğu sürece freni çekiyor (`HoldTool.press`); klavyeyle basınca 0,45 sn çekiş. Önceden tek basış 0,25 sn çekiyordu. Asıl sorun da şuydu: fare sağ üstteki düğmelere giderken "sağa yönlendirme" sayılıyordu ve oka üstün geliyordu. Artık fare oyun alanından çıkınca fareyle yönlendirme duruyor.
- Fren gücü 3,2 → 4,8, sönüm 1,7 → 2,3. Esintiler 1,2–2,8 → 0,9–2,2. Fren, yerçekimiyle en sert esintinin toplamını her zaman yenebiliyor.

## Gramofon ve plaklar
- Gramofon: Sketchfab'da Nikolas Gaertling'in "Gramophone" modeli (CC BY). Seçme sebebi: tabla, plak, iğne kolu ve kol ayrı parçalar, ve gerçekçi PBR dokular. Daha çok beğenilen başka gramofonlar vardı ama tablaları ayrılmıyordu ya da daha stilize görünüyorlardı.
- Dolap: Poly Haven ClassicNightstand_01 (CC0). Gramofon fotoğrafın altına, Bartın ışığının içine kondu. Bartın tavan spotu biraz aşağıya ve daha geniş açıya (0,4 → 0,5 rad) alındı; böylece fotoğraf, kavanoz, gramofon ve plaklar aynı ışık havuzunda duruyor.
- Gramofon sola doğru 1,1 rad çevrildi. Düz dururken borusu kameraya bakıyor ve tablayı kapatıyordu. Taranmış modelin malzemeleri tamamen metalikti ve loş odada simsiyah görünüyordu; metalness 0,55'e indirildi.
- Plak için ayrı bir 3D model indirilmedi. 12" plak basit bir silindir; oluklar, parlak cila (clearcoat) ve kapak resimli etiket CanvasTexture ile çiziliyor. Bu yöntem kapak resmini etikete koymayı kolaylaştırıyor. Hazır plak modellerinin hepsi kendi etiketiyle geliyordu.
- Kılıflar bir resim rafında (lipli ledge) üst üste binerek duruyor; her plağın üst kenarı kılıfından biraz dışarı taşıyor. Raftan gramofona uçan parça bu plak.
- Müzik bir `<audio>` elemanıyla akıyor (`preload="none"`): 18 MB'lık şarkılar ilk yüklemeye girmiyor, plak konunca iniyor. Ses Web Audio grafiğine bağlı; böylece Sound düğmesi ve kaskın boğuklaştırması müziğe de uyguluyor. Müzik reverb'e gitmiyor, ses seviyesi 0,62.
- Plak koymak sesi açıyor (tıklama zaten kullanıcının hareketi). Ses kapatılınca müzik duraklıyor, ses açılınca devam ediyor.
- Şarkı bitince sıradaki plak konuyor. Şarkı dosyası olmayan plaklar atlanıyor; dosya yoksa tarayıcının `error` olayı yakalanıp plak "henüz şarkısı yok" olarak işaretleniyor.
- Media Session'da play ve pause ayrı işleniyor. İlk sürümde ikisi de aç/kapa yapıyordu; tarayıcı zaten çalarken "play" gönderince müzik duruyordu.
- Header'da "now playing" çalar var. Telefonda header'a sığmadığı için header'ın altında, solda küçük bir düğme olarak duruyor. Kaskı çıkarma düğmesi telefonda bunun altına kaydırıldı.
- Plak alma ve geri koyma sürükle-bırakla yapılıyor (Kerem'in isteği). Plak sürüklenirken duvara paralel, gramofonun hemen önündeki bir düzlemde taşınıyor. Kamera, raf ve gramofon birlikte görünecek şekilde geri çekiliyor. Bırakma hedefleri: tablaya 30 cm'den yakınsa gramofon; rafın 18 cm genişletilmiş kutusunun içindeyse raf; ikisi de değilse plak geldiği yere dönüyor. Tablanın mili ve tablanın kendisi de "plak" sayılıyor; ortadan tutulabilsin diye.
- Tıklamayla plak koyan düğmeler klavye erişilebilirliği için kaldırılmadı; görsel olarak gizli, Tab ile odaklanınca görünüyorlar. Caption'daki "Next record" düğmesi kaldırıldı (header'daki çalarda duruyor).
- Telefonda gramofon ve raf yakın planındayken canvas'ın `touch-action`'ı `none` yapılıyor; parmakla sürüklemek sayfayı kaydırmasın diye.
- Plak sürükleme her durumda açık: raf ya da gramofon görünüyorsa (alet ya da bilgisayar kullanılmıyorken) plak tutulabiliyor. Önceden sadece Bartın aktif durakken ya da raf/gramofon yakın planındayken çalışıyordu. Rafın tahtasına ya da plaklar arasındaki boşluğa basınca en yakın plak tutuluyor; tablada da plağın 22 cm yakınındaki her yer o plağı tutuyor.
- Yayın: GitHub Pages, https://keremkt.github.io/ (GitHub Actions ile her push'ta derlenip yayınlanıyor). Canonical, OG, sitemap ve robots bu adrese çevrildi; görünen marka adı keremkaratas.dev olarak kaldı. Commit e-postaları GitHub no-reply adresine çevrildi. Şarkılar Kerem'in kararıyla yayında.
