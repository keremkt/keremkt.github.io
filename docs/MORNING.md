# Sabah raporu

> Bu dosya gece boyunca güncellenir; plan bitince tamamlanır.

## Durum

- Faz 1 (iskelet): tamamlandı.
- Faz 2 (oda ve ışık): tamamlandı.
- Faz 3 (kâğıt objeler ve geçici fotoğraflar): tamamlandı.
- Faz 4 (fiziksel objeler): tamamlandı.
- Faz 5 (belge stilleri): tamamlandı.
- Faz 6 (yakınlaştırma, etkileşimler, ses): tamamlandı.
- Faz 7 (yükleme ekranı, final, iletişim): tamamlandı.
- Faz 8 (mobil, performans, erişilebilirlik, SEO): tamamlandı.

## TODO

- Geçici Dubrovnik fotoğrafının (`public/photos/munster/dubrovnik.jpg`) köşesinde küçük bir filigran var; kendi fotoğrafınla değiştirirken düzelecek.
- Kask (`public/models/helmet.glb`) fotogrametri taraması; iç kenarları pürüzlü. Daha iyi bir model bulunabilir.
- Wetsuit modeli sade; tebeşir torbası kodla yapıldı. İkisi için de daha iyi model bulunabilir.
- Fotoğraf makinesi X-S10 değil, X-T2 modeli.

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
