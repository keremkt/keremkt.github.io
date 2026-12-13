import type { Content } from './types';

const tr: Content = {
  meta: {
    title: 'Kerem Karataş — yazılım geliştirici, Ankara',
    description:
      "Kerem Karataş, Ankara'da yaşayan bir mobil ve web geliştirici. Lamba ışığıyla aydınlanan, şimdiye kadarki hikâyesini saklayan bir odada dolaşın: Karadeniz'den Atlantik'e.",
  },
  ui: {
    soundOn: 'Ses açık',
    soundOff: 'Ses kapalı',
    soundOnAria: 'Ses açık. Sesi kapat',
    soundOffAria: 'Ses kapalı. Sesi aç',
    langAria: 'Switch to English',
    skip: 'İletişime geç',
    timelineAria: 'Zaman çizelgesi',
    loading: ['Lamba yakılıyor…', 'Raflar siliniyor…', 'Gitar akort ediliyor…', 'Harita iğneleniyor…'],
    loadingAria: 'Oda yükleniyor',
    enter: 'Odaya gir',
    zoomBarAria: 'Yakından bakabileceğin objeler',
    zoomSelect: 'Yakınlaş…',
    done: 'Tamam',
    doneAria: 'Tamam, geri çekil',
    emailLabel: 'E-posta',
    dragHint: 'Etrafa bakmak için sürükle',
    zoomHint: 'Yakınlaşmak için bir objeye tıkla',
    close: 'Kapat',
    interact: 'Dene',
    postcardNote: 'Keşke sen de burada olsaydın.',
    mapCities: 'Haritadaki şehirler',
    printsList: 'İpteki baskılar',
    pickUp: 'Makineyi eline al',
    putDown: 'Makineyi bırak',
    cameraAria: 'Fotoğraf makinesi. Nişan al ve odanın fotoğrafını çek',
    shutter: 'Fotoğraf çek',
    zoomIn: 'Yakınlaştır',
    zoomOut: 'Uzaklaştır',
    playback: 'Fotoğraflarına bak',
    noPhotos: 'Henüz fotoğraf yok',
    savePhoto: 'Kaydet',
    deletePhoto: 'Sil',
    prevPhoto: 'Önceki fotoğraf',
    nextPhoto: 'Sonraki fotoğraf',
    backToShooting: 'Çekime dön',
    grid: 'Izgara',
    flashLabel: 'Flaş',
    flashAuto: 'Flaş: otomatik',
    flashOff: 'Flaş: kapalı',
    cameraHint: 'Nişan almak için sürükle · Zoom için tekerlek · Yürümek için WASD · Çekmek için Boşluk',
    cameraHintTouch: 'Nişan almak için sürükle · Zoom için iki parmak · Deklanşöre dokun',
    photoCount: 'Fotoğraf',
    camShutter: 'Deklanşör',
    camZoomIn: 'Yakınlaştır (T)',
    camZoomOut: 'Uzaklaştır (W)',
    camPlayback: 'Oynat',
    camFlash: 'Flaş',
    camGrid: 'Izgara',
    camHintHeld: 'Makinenin üstündeki deklanşöre bas · Bakmak için sürükle · Zoom için tekerlek · Yürümek için WASD',
    camHintTouchHeld: 'Makinenin üstündeki deklanşöre dokun · Bakmak için sürükle · Zoom için iki parmak',
    sticksTitle: 'Bagetler',
    sticksHint: 'Çalmak için trampete tıkla · Kenar daha parlak çıkar · Jant tık sesi verir · Tuşlar: F / J, jant için D / K',
    sticksHintTouch: 'Çalmak için trampete dokun · Kenar daha parlak çıkar · Jant tık sesi verir',
    stickLeft: 'Sol baget (F)',
    stickRight: 'Sağ baget (J)',
    stickRim: 'Jant vuruşu (D / K)',
    putBack: 'Yerine koy',
    sip: 'Bir yudum al',
    pickWing: 'Kanadı uçur',
    wingTitle: 'Yamaç paraşütü kanadı',
    wingHint: 'Kanadı önünde havada tut · Rüzgâra karşı fareyi sağa sola (ya da A / D) oynat',
    wingHintTouch: 'Kanadı önünde havada tut · Yönlendirmek için ekranın sol ya da sağ yarısına basılı tut',
    brakeLeft: 'Sol fren (A)',
    brakeRight: 'Sağ fren (D)',
    inflate: 'Şişir',
    aloft: 'Havada',
    feetOff: 'Ayaklar yerden kesildi!',
    collapsed: 'Kanat çöktü! Yeniden şişir',
    wearHelmet: 'Kaskı tak',
    removeHelmet: 'Kaskı çıkar',
    flightsLabel: 'Uçuşlar',
    flightTitle: '{n}. uçuş',
    duration: 'Süre',
    maxAlt: 'En yüksek irtifa',
    replay: 'Tekrar oynat',
    kitingNote: 'Henüz uçuş yok: ilk gün yer çalışmasıydı, kanadı başımın üstünde tutmaya çalıştım. Sen de deneyebilirsin.',
    pickSticks: 'Bagetleri eline al',
    tempo: 'Tempo',
    racketTitle: 'Tenis raketi',
    racketHint: 'Topu havada tutmak için raketi oynat · Servis için tıkla',
    pickRacket: 'Raketi eline al',
    bounces: 'Sektirme',
    best: 'En iyi',
    serve: 'Servis için tıkla',
    missed: 'Düşürdün!',
    useComputer: 'Bilgisayarı kullan',
    chordsLabel: 'Akorlar',
    playProgression: 'Am–F–C–G çal',
    credits: 'Emeği geçenler',
    creditsModels: 'CC BY 4.0 lisansıyla kullanılan 3D modeller:',
    creditsOther: 'Dokular ve ortam ışığı Poly Haven ve ambientCG’den (CC0). Harita verisi Natural Earth’ten (kamu malı). Fotoğraflar Wikimedia Commons, StockSnap ve Flickr’dan alınmış geçici CC0 görseller.',
    by: '—',
  },
  stops: {
    intro: {
      rail: 'Bartın',
      year: '',
      html: `<h1>Merhaba, ben Kerem.</h1>
<p>Ankara'da yaşayan, mobil ve web programlamaya odaklanan bir yazılım geliştiriciyim.</p>
<p>Bu oda şimdiye kadar yaptıklarımı saklıyor. Üç duvarı dolu. Dördüncüsü hâlâ boş.</p>
<p>Hikâye, doğduğum yerde, Karadeniz kıyısındaki Bartın'da başlıyor.</p>
<p class="hint hint--mouse"><em>Odada dolaşmak için kaydır. Etrafa bakmak için sürükle. Yakınlaşmak için bir objeye tıkla. Bazı eşyaları eline alıp kullanabilirsin.</em></p>
<p class="hint hint--touch"><em>Odada dolaşmak için yukarı kaydır. Etrafa bakmak için sürükle. Yakınlaşmak için bir objeye dokun. Bazı eşyaları eline alıp kullanabilirsin.</em></p>`,
    },
    code: {
      rail: 'İlk kod',
      year: '2018',
      doc: { label: "kerem@hp-laptop: ~/ilk-kod", meta: ["$ python hello.py", "Hello, world!"] },
      html: `<h2>9. sınıf.</h2>
<p>İlk kod satırlarımı yazdım ve bir şey yerine oturdu. O günden beri bilgisayarda bir şeyler yapıyorum.</p>`,
    },
    guitar: {
      rail: 'Gitar',
      year: '2018–2022',
      doc: { label: "Am · F · C · G", meta: ["e|----7---5------|", "B|--8------8-----|"] },
      html: `<h2>Sonra gitar.</h2>
<p>Lisede gitara tutuldum. Müzik hâlâ en büyük tutkum.</p>`,
    },
    ankara: {
      rail: 'Ankara',
      year: '2024',
      doc: { label: "ANKARA ÜNİVERSİTESİ · ÖĞRENCİ KİMLİĞİ", meta: ["BÖTE · Bilgisayar ve Öğretim Teknolojileri Eğitimi", "2024'ten beri"] },
      html: `<h2>Sonra Ankara.</h2>
<ul>
<li><strong>2024:</strong> 19 yaşında, Ankara Üniversitesi'nde Bilgisayar ve Öğretim Teknolojileri Eğitimi okumak için Ankara'ya geldim.</li>
<li><strong>2024:</strong> Bateri öğrenmeye başladım. Çok ilerletemedim ama hâlâ biraz çalabiliyorum.</li>
<li><strong>2024–bugün:</strong> Ankara Üniversitesi'nin web sitelerinde kısmi zamanlı çalışıyorum.</li>
</ul>`,
    },
    sky: {
      rail: 'Yamaç paraşütü',
      year: '2024',
      doc: { label: "UÇUŞ DEFTERİ", meta: ["TARİH", "KALKIŞ", "SÜRE", "İRTİFA"] },
      html: `<h2>Sonra gökyüzü.</h2>
<p>Ankara'nın denizi yok, ben de yukarı çıktım. Üniversitenin topluluğuyla yamaç paraşütüne başladım.</p>`,
    },
    lincoln: {
      rail: 'Lincoln, NH',
      year: '2025 yazı',
      doc: { label: "MESAİ KARTI · RIVERWALK RESORT", meta: ["GİRİŞ 06:52", "ÇIKIŞ 15:04", "GİRİŞ 17:30", "ÇIKIŞ 23:11"] },
      html: `<h2>Sonra Amerika.</h2>
<p>İlk yılın sonunda Work and Travel ile Lincoln, New Hampshire'a gittim. Housekeeping, busser, houseman, aşçı. Biraz her şeyi yaptım.</p>
<p>Kazandığım her doların bir planı vardı: Avrupa.</p>`,
    },
    camera: {
      rail: 'Fotoğraf makinesi',
      year: '2026',
      doc: { label: "FUJI ▸ RULO 01 ▸ 400", meta: ["12", "12A", "13", "13A"] },
      html: `<h2>Sonra bir fotoğraf makinesi.</h2>
<p>Erasmus'tan önce bir fotoğraf makinesi aldım. Beni heyecanlandıran yeni hobiler denemek ve anılarımı saklamak istiyordum.</p>
<p>İki ay sonra arkadaşlarımın düğün fotoğrafçısıydım.</p>`,
    },
    munster: {
      rail: 'Münster',
      year: 'Nisan 2026',
      doc: { label: "BİNİŞ KARTI", meta: ["FMO → CDG · DBV · BRI · FCO · NAP · BCN → SDR", "KOLTUK 17C", "KAPI B4"] },
      html: `<h2>Sonra Münster.</h2>
<p>Nisan 2026'da Erasmus için Almanya'da Münster'e gittim. Oradan Paris, Dubrovnik, Bari, Roma, Napoli, Barselona ve daha fazlası.</p>
<p>Yeni sporlar da denedim: bouldering, tenis ve sörf. Hayatımın en güzel zamanıydı.</p>`,
    },
    surf: {
      rail: 'San Vicente',
      year: '2026 yazı',
      doc: { label: "SAN VICENTE SÖRF KAMPI · 2026", meta: ["MED 06:12 · 3,4 m", "CEZİR 12:31 · 0,8 m", "MED 18:40 · 3,6 m"] },
      html: `<h2>Sonra okyanus.</h2>
<p>Erasmus'un sonunda İspanya'da San Vicente'de bir sörf kampına gittim. Karadeniz'de doğdum, Atlantik'te dalga yakaladım. İnanılmazdı.</p>`,
    },
    now: {
      rail: 'Şimdi',
      year: 'Bugün',
      doc: { label: "now.ts", meta: [] },
      html: `<h2>Şimdi.</h2>
<p>Ankara'ya, evime döndüm ve yeniden yazılıma, özellikle mobil ve web programlamaya odaklandım. Hedefim: işimde gerçekten iyi olmak ve şimdiye kadar sahip olduğum özgürlüğü katlamak.</p>`,
    },
    future: {
      rail: 'Sonra',
      year: '',
      html: `<h2>Bu duvar hâlâ boş.</h2>
<p>İleride ne olacak bilmiyorum. Ama geriye baktığımda güzel anılarımın olması beni geleceğe karşı umutlu yapıyor.</p>
<p class="contact-title"><strong>Bana ulaş:</strong></p>
<div class="contact" data-contact></div>`,
    },
  },
  objects: {
    'blacksea-photo': 'Karadeniz fotoğrafı',
    'pebble-jar': 'Çakıl kavanozu',
    'old-laptop': 'Eski HP laptop',
    telecaster: 'Telecaster',
    'chord-sheets': 'Akor kâğıtları',
    'picks-capo': 'Penalar ve kapo',
    'student-id': 'Öğrenci kimliği',
    drums: 'Trampet',
    wing: 'Paraşüt kanadı',
    helmet: 'Kask',
    logbook: 'Uçuş defteri',
    'name-tag': 'İsim kartı ve önlük',
    'tip-jar': 'Bahşiş kavanozu',
    'mountains-photo': 'White Mountains',
    timecards: 'Mesai kartları',
    xs10: 'Fujifilm X-S10',
    prints: 'Baskılar',
    'europe-map': 'Avrupa haritası',
    tickets: 'Biletler ve hatıralar',
    climbing: 'Tırmanış ayakkabısı',
    racket: 'Tenis raketi',
    surfboard: 'Sörf tahtası',
    wetsuit: 'Wetsuit',
    macbook: 'MacBook Pro',
    lamp: 'Masa lambası',
    mug: 'Kahve kupası',
    window: 'Pencere',
  },
};

export default tr;
