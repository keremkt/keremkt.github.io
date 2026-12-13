# Gece çalışması rehberi

Bu dosya senin için; Claude Code'un okuması gerekmiyor.

Akış şöyle: Claude Code'u açıyorsun, sana sorularını soruyor, cevaplıyorsun, sonra tek bir `/goal` komutu veriyorsun ve yatıyorsun. Claude Code `docs/PLAN.md`'deki 9 fazı sırayla, onay beklemeden uyguluyor.

İki özellik bunu mümkün kılıyor:
- **Auto mode:** Rutin işlemler (dosya yazma, npm, git commit) için onay sormuyor. Riskli şeyleri bir güvenlik modeli kendisi engelliyor.
- **/goal:** Verdiğin koşul sağlanana kadar Claude'u çalıştırmaya devam ettiriyor. Her turdan sonra ayrı bir model "bitti mi?" diye kontrol ediyor.

---

## 1. Hazırlık (bir kere)

- Claude Code'u güncelle: `claude update`
- Bilgisayarında Node.js'in güncel LTS sürümü kurulu olsun.
- Klasörü hazırla:

```bash
mkdir -p keremkaratas.dev/docs
cd keremkaratas.dev
# CLAUDE.md dosyasını bu klasöre koy
# STORY.md ve PLAN.md dosyalarını docs/ klasörüne koy
git init
```

## 2. Bilgisayarın uyumasın

Bilgisayar uyursa Claude Code da durur.

**MacBook:**
- Şarj aletini tak, **kapağı kapatma**.
- Claude Code'u şu komutla başlat. `caffeinate` komut çalıştığı sürece Mac'in uyumasını engeller:

```bash
caffeinate -is claude --permission-mode auto
```

**Windows'ta çalıştıracaksan:** Ayarlar → Sistem → Güç bölümünden "fişe takılıyken uyku: hiçbir zaman" seç ve `claude --permission-mode auto` ile başlat.

Açılınca alttaki durum çubuğunda **`⏵⏵ auto mode on`** yazısını gör.

## 3. Soruları cevapla

Bu promptu yapıştır:

```
CLAUDE.md, docs/STORY.md ve docs/PLAN.md dosyalarını dikkatle oku.

Bu gece ben uyurken docs/PLAN.md'deki bütün planı tek başına uygulayacaksın. Çalışma başladıktan sonra bana hiçbir şey soramayacaksın.

Bu yüzden şimdi, kod yazmadan önce, planı uygularken kararını değiştirecek bütün sorularını tek seferde sor (en fazla 10 soru). Makul bir varsayımla çözebileceğin şeyleri sorma; onları sonra DECISIONS.md'ye yazarsın. Henüz kod yazma.
```

Sorularını cevapla. Sorusu yoksa doğrudan 4. adıma geç.

## 4. Hedefi ver ve başlat

Bunu olduğu gibi yapıştır. Bu komut işi hemen başlatır, ayrıca bir prompt yazmana gerek yok:

```
/goal docs/PLAN.md içindeki bütün maddeler [x] olarak işaretlendi, son `npm run build` hatasız bitti, docs/screenshots/ altında her durağın final ekran görüntüsü var, docs/MORNING.md tamamlandı ve `git status` temiz. Bunu kanıtlamak için en sonda PLAN.md'nin içeriğini, build çıktısının son satırlarını ve `git status` çıktısını göster. Bana soru sorma; takıldığın yerde CLAUDE.md'deki gece modu kurallarına uy. 150 turdan sonra dur.
```

Durum çubuğunda **`◎ /goal active`** yazısını gör.

**Yatmadan önce 10–15 dakika izle.** Projeyi kurup ilk dosyaları yazmaya başladığını, bir onay sorusunda takılmadığını gör. Sonra yatabilirsin; terminali kapatma.

---

## Gece olabilecekler

- **Kullanım limitin dolabilir.** Claude Code oturumda bekler ve limit sıfırlanınca kendiliğinden devam eder. Bunun için terminal açık kalmalı ve bilgisayar uyumamalı. Aynı gece üç kez limite takılırsa otomatik devam etmeyi bırakır.
- **Auto mode bir işlemi engelleyebilir.** Engellenen işlemi atlayıp devam eder. Art arda 3 kez engellenirse sana sormaya döner; sabah onu onaylarsın.
- **Bir hata yüzünden hedef silinebilir.** Ekranda "Goal cleared" yazar. Sabah `/goal` komutunu tekrar verirsin, kaldığı yerden devam eder.

## Sabah

1. Terminale bak: Hedef tamamlandı mı, yoksa bir yerde mi bekliyor?
2. `docs/MORNING.md` dosyasını oku. Neler yapıldı, hangi kararlar alındı, neler eksik kaldı hepsi orada.
3. Siteyi aç:

```bash
npm run dev
```

Terminalde çıkan adresi (genelde `http://localhost:5173`) tarayıcıda aç.

4. İş bitmediyse aynı oturuma "Kaldığın yerden devam et" yaz ve 4. adımdaki `/goal` komutunu tekrar ver. Terminali kapattıysan `claude --continue` ile son oturumu geri açabilirsin; aktif bir hedef varsa o da geri gelir.

---

## Revize şablonu (site bittikten sonra)

```
[ekran görüntüsünü yapıştır]

Durak: <durak adı, ör. lincoln>
Sorun: <ne yanlış, ör. "bahşiş kavanozu rafın içine gömülmüş, isim kartı okunmuyor">
İstediğim: <nasıl olmalı>

Sadece bunu düzelt, başka hiçbir şeye dokunma. Bitince ekran görüntüsü alıp kontrol et ve commit at.
```

Birden fazla revizeyi tek seferde de verebilirsin. Liste uzunsa bunları `docs/REVISIONS.md` dosyasına yaz ve şunu söyle: "docs/REVISIONS.md'deki her maddeyi sırayla uygula, her birinden sonra build ve commit." İstersen bunu da bir gecede yaptırırsın.

## Fotoğraf değiştirme

`docs/PHOTOS.md` dosyasına bak ve kendi fotoğrafını `public/photos/<durak>/` klasörüne aynı isimle koy. Sonra şunu yaz:

```
public/photos klasöründe bazı fotoğrafları kendi fotoğraflarımla değiştirdim. photos.ts içinde bunların placeholder değerini false yap, kaynaklarını "Kerem Karataş" olarak güncelle ve fotoğrafların çerçevelere düzgün oturduğunu kontrol et.
```

## Yayına alma (en son)

```
Siteyi yayınlamak istiyorum. Vercel, Netlify ve Cloudflare Pages'ten bu proje için hangisinin uygun olduğunu öner ve keremkaratas.dev alan adını nasıl bağlayacağımı adım adım anlat. Benim yapmam gereken adımları (hesap açma, alan adı satın alma, DNS ayarları) ayrı bir liste olarak ver.
```
