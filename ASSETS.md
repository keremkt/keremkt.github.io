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

**Kodla yapılanlar (dış asset değil):** pencere doğraması ve camı, mermer denizlik, süpürgelikler, raf braketleri, çiviler, askılar, tavan ray spotları, pencereden görünen gökyüzü/şehir silueti (shader), güneş hüzmesi.
