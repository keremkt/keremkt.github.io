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
| `public/models/gramophone.glb` | Gramofon (Bartın) | https://sketchfab.com/3d-models/gramophone-dea5557997d74b75bf651de920891480 | Nikolas Gaertling (NikolasGaertling) | CC BY 4.0 | GLB, meshopt + WebP 1024 (3,1 MB → 310 KB); 0,5 m yüksekliğe ölçeklendi; metalness 0,55'e indirildi (karanlık odada siyah görünmesin); modelin kendi plağı gizlendi, yerine kapaklı plak kodda çiziliyor; tabla döndürmek için ayrı bir pivota alındı |
| `public/models/record-cabinet.glb` | Gramofonun durduğu küçük dolap | https://polyhaven.com/a/ClassicNightstand_01 | Poly Haven | CC0 | GLB, meshopt + WebP 1024; 0,56 m yüksekliğe ölçeklendi |
| Plaklar ve kılıfları (kod) | Raftaki plaklar | `src/objects/records.ts` | — | — | Model değil: 12" plak silindir geometri + CanvasTexture (oluklar, etiket ve ortada kapak resmi); kılıf ince kutu, ön yüzü kapak resmi |
| `public/musics/*.mp3`, `public/musics/covers/*` | Gramofonda çalan şarkılar ve plak kapakları | Kerem'in eklediği dosyalar | — | Telifli (sanatçılara ait) | Değişiklik yok. Yayına almadan önce lisans durumuna bak (MORNING.md) |
| `public/models/telecaster.glb` | Fender Telecaster (gitar) | https://sketchfab.com/3d-models/fender-telecaster-89addc68104c4634b1c12fb7b37eef33 | komov (komov) | CC BY 4.0 | GLB, meshopt + WebP 1024; 1,02 m yüksekliğe ölçeklendi, sehpaya yaslandı |
| `public/models/guitar-stand.glb` | Ahşap gitar sehpası | https://sketchfab.com/3d-models/wooden-guitar-stand-guitar-rack-asset-64e5fe719d5c4379b1f4436b5d6aabed | Hineline (hineline) | CC BY 4.0 | GLB, meshopt + WebP 512 |
| `public/models/capo.glb` | Kapo | https://sketchfab.com/3d-models/black-capo-813c5d16ec3147caa673f577ea2dfaab | PABSTon3DO (PABSTon3DO) | CC BY 4.0 | GLB, meshopt + WebP 512; 8,5 cm |
| `public/models/old-laptop.glb` | Lisedeki eski HP laptop | https://sketchfab.com/3d-models/laptop-e3da557f5df6406699c5d0bfbf83b688 | GeniusPilot2016 (GeniusPilot2016) | CC BY 4.0 | GLB, meshopt + WebP 1024; ekran malzemesi kodda çizilen Python IDLE ekranıyla değiştirildi |
| `public/models/drumsticks.glb` | Bagetler | https://sketchfab.com/3d-models/drumsticks-610a13ddadf14d2cb52111d4f0ca93fa | Kamil.Fujarski (Kamil.Fujarski) | CC BY 4.0 | GLB, meshopt + WebP 512 |
| `public/models/helmet.glb` | Yamaç paraşütü kaskı (Plusmax, fotogrametri) | https://sketchfab.com/3d-models/plusmax-plusair-helmet-low-res-photogrammetry-43906b2487d54d4bac8bf216cddf7387 | gcmartinelli (gcmartinelli) | CC BY 4.0 | %20'ye sadeleştirildi, WebP 512. TODO: daha iyi model (taramanın iç kenarları pürüzlü) |
| `public/models/apron.glb` | Lincoln iş önlüğü | https://sketchfab.com/3d-models/apron-5b59f689e825446d8a8f4b77d47a6b18 | Alexander Kurmanin (kurmanin) | CC BY 4.0 | GLB, meshopt + WebP 1024; derinliği %35'e basıldı (duvarda asılı), üstüne "KEREM" isim kartı eklendi |
| `public/models/camera.glb` | Fujifilm X-S10 yerine Fujifilm X-T2 | https://sketchfab.com/3d-models/fujifilm-x-t2-camera-c9782122f2844529b35ff49324a214bd | Sander_Casier (Sander_Casier) | CC BY 4.0 | GLB, meshopt + WebP 1024; X-S10 modeli bulunamadı, en yakın retro Fuji gövdesi. TODO: X-S10 modeli |
| `public/models/climbing-shoe.glb` | Tırmanış ayakkabısı (çift için iki kopya) | https://sketchfab.com/3d-models/climbing-shoe-scan-lowpoly-cb2cedcb90cd48999632e4aa33488262 | sixonetwo (evan4129) | CC BY 4.0 | GLB, meshopt + WebP 1024 |
| (kod) `createChalkBag()` in `src/objects/props.ts` | Tebeşir torbası | — | kod | — | Sketchfab modeli (Cheezguzzler) yakından kötü göründüğü için kodla çizildi: kumaş doku, polar ağız, ip, fırça. TODO: daha iyi model |
| (kod) tenis topu, `src/tools/racket-tool.ts` | Tenis topu (raket oyunu) | — | kod | — | Küre + CanvasTexture keçe dokusu ve dikiş çizgisi |
| `public/models/racket.glb` | Wilson tenis raketi (Blade) | https://sketchfab.com/3d-models/tennis-racket-wilson-blade-599589f98217465f960310104b7aa474 | Murzin (Murzin) | CC BY 4.0 | GLB, meshopt + WebP 1024; dik çevrilip duvara yaslandı |
| `public/models/surfboard.glb` | Soft-top sörf tahtası | https://sketchfab.com/3d-models/surfboard-58873069d37f4dc18993d99d45189b05 | Scott VanArsdale (vanart) | CC BY 4.0 | Gövde 8 ft (2,44 m) × 0,57 m × 8 cm oranlarına esnetildi; malzeme kodda çizilen soft-top köpük güverte + beyaz kaygan alt yüzle değiştirildi, dokular 128 px |
| `public/models/wetsuit.glb` | Wetsuit | https://sketchfab.com/3d-models/wetsuit-766fdfdfe1314892aa002346a46e09a4 | IsabelW (IsabelW) | CC BY 4.0 | GLB, meshopt + WebP 512; dikey çevrildi, kodda ahşap askı eklendi. TODO: daha iyi model (düşük poligon) |
| `public/models/macbook.glb` | MacBook Pro | https://sketchfab.com/3d-models/macbook-pro-m3-16-inch-2024-8e34fc2b303144f78490007d91ff57c4 | jackbaeten (jackbaeten) | CC BY 4.0 | GLB, meshopt + WebP 1024 |
| `public/models/mug.glb` | Kahve kupası | https://sketchfab.com/3d-models/coffee-mug-caneca-de-cafe-2f3c24f3788340a1bcf4ef992e8ea84d | ArthurBoni (ArthurBoni) | CC BY 4.0 | GLB, meshopt + WebP 512; renk dokusu optimizasyonda beyaza döndü, beyaz seramik kupa olarak bırakıldı |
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
| `public/photos/munster/dubrovnik.jpg` | Geçici fotoğraf (bkz. docs/PHOTOS.md) | https://commons.wikimedia.org/wiki/File:Dubrovnik-Sea.jpg | fjaka | CC0 1.0 | 4:3 kırpıldı, 1000×750, JPEG yeniden sıkıştırıldı (filigranlı eski fotoğrafın yerine) |
| `public/photos/munster/munster.jpg` | Geçici fotoğraf (bkz. docs/PHOTOS.md) | https://commons.wikimedia.org/w/index.php?curid=167738782 | Mitumial | CC0 1.0 | Uzun kenar en fazla 1280 px, JPEG yeniden sıkıştırıldı |
| `public/photos/munster/bari.jpg` | Geçici fotoğraf (bkz. docs/PHOTOS.md) | https://commons.wikimedia.org/w/index.php?curid=53444679 | MDT95 | CC0 1.0 | Uzun kenar en fazla 1280 px, JPEG yeniden sıkıştırıldı |
| `public/photos/munster/naples.jpg` | Geçici fotoğraf (bkz. docs/PHOTOS.md) | https://commons.wikimedia.org/wiki/File:Naples_Vesuvius.JPG | Pizzaemandolino | CC0 | Uzun kenar en fazla 1280 px, JPEG yeniden sıkıştırıldı |
| `public/photos/munster/san-vicente.jpg` | Geçici fotoğraf (bkz. docs/PHOTOS.md) | https://commons.wikimedia.org/wiki/File:San_Vicente_de_la_Barquera_01.jpg | Zarateman | CC0 | Uzun kenar en fazla 1280 px, JPEG yeniden sıkıştırıldı |

**Kodla yapılanlar (dış asset değil):** pencere doğraması ve camı, mermer denizlik, süpürgelikler, raf braketleri, çiviler, askılar, tavan ray spotları, pencereden görünen gökyüzü/şehir silueti (shader), güneş hüzmesi. Kodla yapılan fiziksel objeler (`src/objects/props.ts`): çakıl kavanozu (cam + çakıllar), bahşiş kavanozu ve dolarlar/bozukluklar, penalar, gitar kablosu ve jak, SD kart, Alman çikolatası (markasız), şehir magnetleri, trampet ve sehpası (indirilebilir trampet modeli eğik ve bagetlere yapışıktı), tavandan asılı yamaç paraşütü kanadı (hücreli kanat profili, ipler, taşıyıcı kayışlar), kanat çantası, wetsuit askısı. Tüm kâğıt objeler `CanvasTexture` ile kodda çizildi: fotoğraf çerçeveleri, akor/tab kâğıtları, uydurma öğrenci kimliği ve personel kartı, ders programı, uçuş defteri, mesai kartları, "KEREM" isim kartı, ipteki baskılar ve mandallar, kontakt baskı, raptiyeler, bant, kırmızı ip, biniş kartları ve tren biletleri, eski laptopun ekranı (Python IDLE).

## Credits (CC BY 4.0)

Bu modeller Creative Commons Attribution 4.0 lisanslı; sitede de credits olarak listelenir:

- Fender Telecaster — komov — https://sketchfab.com/3d-models/fender-telecaster-89addc68104c4634b1c12fb7b37eef33
- Wooden guitar stand | Guitar rack asset — Hineline — https://sketchfab.com/3d-models/wooden-guitar-stand-guitar-rack-asset-64e5fe719d5c4379b1f4436b5d6aabed
- Black Capo — PABSTon3DO — https://sketchfab.com/3d-models/black-capo-813c5d16ec3147caa673f577ea2dfaab
- Laptop — GeniusPilot2016 — https://sketchfab.com/3d-models/laptop-e3da557f5df6406699c5d0bfbf83b688
- Drumsticks — Kamil.Fujarski — https://sketchfab.com/3d-models/drumsticks-610a13ddadf14d2cb52111d4f0ca93fa
- Plusmax Plusair helmet (low res photogrammetry) — gcmartinelli — https://sketchfab.com/3d-models/plusmax-plusair-helmet-low-res-photogrammetry-43906b2487d54d4bac8bf216cddf7387
- Apron — Alexander Kurmanin — https://sketchfab.com/3d-models/apron-5b59f689e825446d8a8f4b77d47a6b18
- Fujifilm X-T2 camera — Sander_Casier — https://sketchfab.com/3d-models/fujifilm-x-t2-camera-c9782122f2844529b35ff49324a214bd
- Climbing Shoe Scan LOWPOLY — sixonetwo — https://sketchfab.com/3d-models/climbing-shoe-scan-lowpoly-cb2cedcb90cd48999632e4aa33488262
- Tennis Racket Wilson Blade — Murzin — https://sketchfab.com/3d-models/tennis-racket-wilson-blade-599589f98217465f960310104b7aa474
- Surfboard — Scott VanArsdale — https://sketchfab.com/3d-models/surfboard-58873069d37f4dc18993d99d45189b05
- Wetsuit — IsabelW — https://sketchfab.com/3d-models/wetsuit-766fdfdfe1314892aa002346a46e09a4
- macbook pro M3 16 inch 2024 — jackbaeten — https://sketchfab.com/3d-models/macbook-pro-m3-16-inch-2024-8e34fc2b303144f78490007d91ff57c4
- Coffee Mug - Caneca de Café — ArthurBoni — https://sketchfab.com/3d-models/coffee-mug-caneca-de-cafe-2f3c24f3788340a1bcf4ef992e8ea84d
