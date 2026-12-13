# Asset listesi

Sitede kullanılan her dış asset burada. Değiştirmek için aynı yola aynı isimle yeni dosyayı koymak yeterli (model ölçeği farklıysa `src/objects/` içindeki ilgili dosyada `scale` ayarlanır).

| Dosya | Ne için | Kaynak | Yazar | Lisans | Yapılan değişiklik |
|---|---|---|---|---|---|
| `public/textures/plaster/plaster_{diff,nor,arm}.jpg` | Duvar ve tavan sıvası | https://polyhaven.com/a/plastered_wall_04 | Rob Tuytel | CC0 | 2K'dan 1K'ya (ARM 512) küçültüldü; diffuse kontrastı düşürülüp sıcak kırık beyaza tonlandı |
| `public/textures/parquet/parquet_{diff,nor,arm}.jpg` | Balıksırtı parke | https://polyhaven.com/a/herringbone_parquet | Sergej Majboroda (fotoğraf), Jenelle van Heerden (işleme) | CC0 | Diffuse 2K, normal/ARM 1K, JPEG yeniden sıkıştırıldı |
| `public/textures/oak/oak_{diff,nor,arm}.jpg` | Duvar rafları | https://polyhaven.com/a/oak_veneer_01 | Jenelle van Heerden | CC0 | 1K, JPEG yeniden sıkıştırıldı |
| `public/textures/cork/cork_{diff,nor,arm}.jpg` | Mantar panolar | https://ambientcg.com/view?id=Cork002 | ambientCG (Lennart Demes) | CC0 | 512px; roughness haritası ARM'nin G kanalına taşındı |
| `public/hdr/room.hdr` | Ortam ışığı (düşük yoğunluk) | https://polyhaven.com/a/small_empty_room_1 | Sergej Majboroda | CC0 | 1K, değişiklik yok |
| `public/models/desk.glb` | Çalışma masası | https://polyhaven.com/a/wooden_table_02 | Poly Haven | CC0 | GLB'ye çevrildi, meshopt + WebP 1024 |
| `public/models/desk-lamp.glb` | Masa lambası (gecenin ana ışığı) | https://polyhaven.com/a/desk_lamp_arm_01 | Poly Haven | CC0 | GLB, meshopt + WebP 1024; ampul malzemesi kodda ışık yayan yapıldı |
| `public/models/chair.glb` | Masa sandalyesi | https://sketchfab.com/3d-models/scandinavian-design-chair-eaed29add0af42c2a4b8314588f9f034 | Stuffin3D.com (noobozkurt) | CC0 | GLB, meshopt + WebP 512, 0,92 m yüksekliğe ölçeklendi |
| `public/textures/europe-map.jpg` | Avrupa haritası (Münster) | https://www.naturalearthdata.com/ (ne_50m_land, ne_50m_admin_0_boundary_lines_land) | Natural Earth | Kamu malı | `scripts/render-map.mjs` ile eski harita stiline çizildi (2048×1489) |
| `@fontsource/caveat`, `@fontsource/jetbrains-mono`, `@fontsource/special-elite` | El yazısı, kod ve daktilo yazıları (kâğıt objeler) | npm (Fontsource) | Impallari Type; JetBrains; Astigmatic | SIL OFL 1.1 | Değişiklik yok, siteyle birlikte sunuluyor |
| `public/photos/intro/blacksea.jpg` | Geçici fotoğraf (bkz. docs/PHOTOS.md) | https://commons.wikimedia.org/wiki/File:Visit_Amasra_Bart%C4%B1n_Turkey.jpg | Rleneromero | CC0 | Uzun kenar en fazla 1280 px, JPEG yeniden sıkıştırıldı |
| `public/photos/lincoln/white-mountains.jpg` | Geçici fotoğraf (bkz. docs/PHOTOS.md) | https://stocksnap.io/photo/autumn-mountain-K2RBHXARTC | JJ Skys the Limit | CC0 1.0 | Uzun kenar en fazla 1280 px, JPEG yeniden sıkıştırıldı |
| `public/photos/camera/wedding-1.jpg` | Geçici fotoğraf (bkz. docs/PHOTOS.md) | https://stocksnap.io/photo/maldives-sunset-42CCSLBXA7 | Ibrahim Asad | CC0 1.0 | Uzun kenar en fazla 1280 px, JPEG yeniden sıkıştırıldı |
| `public/photos/camera/wedding-2.jpg` | Geçici fotoğraf (bkz. docs/PHOTOS.md) | https://stocksnap.io/photo/bouquet-flower-84Y7IHKAF1 | Goran Vrakela | CC0 1.0 | Uzun kenar en fazla 1280 px, JPEG yeniden sıkıştırıldı |
| `public/photos/camera/wedding-3.jpg` | Geçici fotoğraf (bkz. docs/PHOTOS.md) | https://stocksnap.io/photo/wedding-ring-Z301VLPWCA | Goran Vrakela | CC0 1.0 | Uzun kenar en fazla 1280 px, JPEG yeniden sıkıştırıldı |
| `public/photos/camera/travel-1.jpg` | Geçici fotoğraf (bkz. docs/PHOTOS.md) | https://stocksnap.io/photo/train-tracks-46BADF516C | Leeroy | CC0 1.0 | Uzun kenar en fazla 1280 px, JPEG yeniden sıkıştırıldı |
| `public/photos/camera/travel-2.jpg` | Geçici fotoğraf (bkz. docs/PHOTOS.md) | https://stocksnap.io/photo/train-station-A618B01675 | Leeroy | CC0 1.0 | Uzun kenar en fazla 1280 px, JPEG yeniden sıkıştırıldı |
| `public/photos/munster/paris.jpg` | Geçici fotoğraf (bkz. docs/PHOTOS.md) | https://stocksnap.io/photo/paris-aerial-WMH53WWA3J | Joe deSousa | CC0 1.0 | Uzun kenar en fazla 1280 px, JPEG yeniden sıkıştırıldı |
| `public/photos/munster/rome.jpg` | Geçici fotoğraf (bkz. docs/PHOTOS.md) | https://stocksnap.io/photo/architecture-building-PMPZ3QCY0U | Jace Grandinetti | CC0 1.0 | Uzun kenar en fazla 1280 px, JPEG yeniden sıkıştırıldı |
| `public/photos/munster/barcelona.jpg` | Geçici fotoğraf (bkz. docs/PHOTOS.md) | https://stocksnap.io/photo/barcelona-spain-F04956C7DE | Daria Nepriakhina | CC0 1.0 | Uzun kenar en fazla 1280 px, JPEG yeniden sıkıştırıldı |
| `public/photos/munster/dubrovnik.jpg` | Geçici fotoğraf (bkz. docs/PHOTOS.md) | https://www.flickr.com/photos/118509905@N07/15472037395 | Bartlomiej Mostek | CC0 1.0 | Uzun kenar en fazla 1280 px, JPEG yeniden sıkıştırıldı |
| `public/photos/munster/munster.jpg` | Geçici fotoğraf (bkz. docs/PHOTOS.md) | https://commons.wikimedia.org/w/index.php?curid=167738782 | Mitumial | CC0 1.0 | Uzun kenar en fazla 1280 px, JPEG yeniden sıkıştırıldı |
| `public/photos/munster/bari.jpg` | Geçici fotoğraf (bkz. docs/PHOTOS.md) | https://commons.wikimedia.org/w/index.php?curid=53444679 | MDT95 | CC0 1.0 | Uzun kenar en fazla 1280 px, JPEG yeniden sıkıştırıldı |
| `public/photos/munster/naples.jpg` | Geçici fotoğraf (bkz. docs/PHOTOS.md) | https://commons.wikimedia.org/wiki/File:Naples_Vesuvius.JPG | Pizzaemandolino | CC0 | Uzun kenar en fazla 1280 px, JPEG yeniden sıkıştırıldı |
| `public/photos/munster/san-vicente.jpg` | Geçici fotoğraf (bkz. docs/PHOTOS.md) | https://commons.wikimedia.org/wiki/File:San_Vicente_de_la_Barquera_01.jpg | Zarateman | CC0 | Uzun kenar en fazla 1280 px, JPEG yeniden sıkıştırıldı |

**Kodla yapılanlar (dış asset değil):** pencere doğraması ve camı, mermer denizlik, süpürgelikler, raf braketleri, çiviler, askılar, tavan ray spotları, pencereden görünen gökyüzü/şehir silueti (shader), güneş hüzmesi. Tüm kâğıt objeler `CanvasTexture` ile kodda çizildi: fotoğraf çerçeveleri, akor/tab kâğıtları, uydurma öğrenci kimliği ve personel kartı, ders programı, uçuş defteri, mesai kartları, "KEREM" isim kartı, ipteki baskılar ve mandallar, kontakt baskı, raptiyeler, bant, kırmızı ip, biniş kartları ve tren biletleri, eski laptopun ekranı (Python IDLE).
