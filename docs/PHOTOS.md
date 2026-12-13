# Fotoğraflar

Sitedeki tüm fotoğraflar şimdilik **geçici** (CC0 / kamu malı stok fotoğraflar). Kendi fotoğrafını koymak için:

1. Aşağıdaki tablodan slotu bul.
2. Kendi fotoğrafını **aynı dosya adıyla** aynı klasöre koy (JPG, uzun kenar 1200–1600 px yeterli).
3. `src/content/photos.ts` içinde o slotun `placeholder` değerini `false` yap ve `source`/`author` alanlarını güncelle.

Fotoğraflar alana "cover" mantığıyla yerleşir: en-boy oranı farklıysa ortadan kırpılır, esnemez. Başka hiçbir dosyaya dokunmana gerek yok.

| Dosya | Ne olmalı | En-boy | Sahnede nerede | Geçici fotoğrafın kaynağı |
|---|---|---|---|---|
| `public/photos/intro/blacksea.jpg` | Black Sea coast at Amasra, Bartın | 4:3 yatay | Duvar 1, ahşap çerçeve (intro) | Rleneromero — CC0 ([kaynak](https://commons.wikimedia.org/wiki/File:Visit_Amasra_Bart%C4%B1n_Turkey.jpg)) |
| `public/photos/lincoln/white-mountains.jpg` | Autumn in the White Mountains, New Hampshire | 3:2 yatay | Duvar 2, siyah çerçeve (lincoln) | JJ Skys the Limit — CC0 1.0 ([kaynak](https://stocksnap.io/photo/autumn-mountain-K2RBHXARTC)) |
| `public/photos/camera/wedding-1.jpg` | The couple at sunset, from the wedding I photographed | 3:2 yatay | Duvar 3, ipteki baskı 1 (camera) | Ibrahim Asad — CC0 1.0 ([kaynak](https://stocksnap.io/photo/maldives-sunset-42CCSLBXA7)) |
| `public/photos/camera/wedding-2.jpg` | The bridal bouquet | 3:2 yatay | Duvar 3, ipteki baskı 2 | Goran Vrakela — CC0 1.0 ([kaynak](https://stocksnap.io/photo/bouquet-flower-84Y7IHKAF1)) |
| `public/photos/camera/wedding-3.jpg` | Wedding rings | 3:2 yatay | Duvar 3, ipteki baskı 3 | Goran Vrakela — CC0 1.0 ([kaynak](https://stocksnap.io/photo/wedding-ring-Z301VLPWCA)) |
| `public/photos/camera/travel-1.jpg` | An old train on the way | 3:2 yatay | Duvar 3, ipteki baskı 4 | Leeroy — CC0 1.0 ([kaynak](https://stocksnap.io/photo/train-tracks-46BADF516C)) |
| `public/photos/camera/travel-2.jpg` | A train station in Europe | 3:2 yatay | Duvar 3, ipteki baskı 5 | Leeroy — CC0 1.0 ([kaynak](https://stocksnap.io/photo/train-station-A618B01675)) |
| `public/photos/munster/munster.jpg` | Prinzipalmarkt and St. Lamberti, Münster | 4:3 yatay | Haritada Münster kartpostalı | Mitumial — CC0 1.0 ([kaynak](https://commons.wikimedia.org/w/index.php?curid=167738782)) |
| `public/photos/munster/paris.jpg` | Paris at night | 3:2 yatay | Haritada Paris kartpostalı | Joe deSousa — CC0 1.0 ([kaynak](https://stocksnap.io/photo/paris-aerial-WMH53WWA3J)) |
| `public/photos/munster/dubrovnik.jpg` | Dubrovnik's old town and walls from the sea | 4:3 yatay | Haritada Dubrovnik kartpostalı | fjaka — CC0 1.0 ([kaynak](https://commons.wikimedia.org/wiki/File:Dubrovnik-Sea.jpg)), 4:3 kırpıldı |
| `public/photos/munster/bari.jpg` | The seafront in Bari | 3:2 yatay | Haritada Bari kartpostalı | MDT95 — CC0 1.0 ([kaynak](https://commons.wikimedia.org/w/index.php?curid=53444679)) |
| `public/photos/munster/rome.jpg` | The Colosseum, Rome | 3:2 yatay | Haritada Roma kartpostalı | Jace Grandinetti — CC0 1.0 ([kaynak](https://stocksnap.io/photo/architecture-building-PMPZ3QCY0U)) |
| `public/photos/munster/naples.jpg` | Naples harbour and Vesuvius | 4:3 yatay | Haritada Napoli kartpostalı | Pizzaemandolino — CC0 ([kaynak](https://commons.wikimedia.org/wiki/File:Naples_Vesuvius.JPG)) |
| `public/photos/munster/barcelona.jpg` | Barcelona’s seafront | 4:3 yatay | Haritada Barselona kartpostalı | Daria Nepriakhina — CC0 1.0 ([kaynak](https://stocksnap.io/photo/barcelona-spain-F04956C7DE)) |
| `public/photos/munster/san-vicente.jpg` | San Vicente de la Barquera | 4:3 yatay | Haritada San Vicente kartpostalı | Zarateman — CC0 ([kaynak](https://commons.wikimedia.org/wiki/File:San_Vicente_de_la_Barquera_01.jpg)) |

Notlar:
- İpteki baskılar (`camera/`) düğün ve yolculuk fotoğrafları için; düğün fotoğraflarında insanların yüzü belirgin olacaksa onların iznini almayı unutma.
- Harita kartpostalları (`munster/`) haritada bir şehre tıklanınca açılır.
- Kontakt baskı (fotoğraf makinesi durağının yazı kutusu ve raftaki kontakt kâğıdı) bu klasördeki fotoğrafları otomatik kullanır.
