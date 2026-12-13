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
    zoomHint: 'Yakınlaşmak için objeye çift tıkla',
  },
  stops: {
    intro: {
      rail: 'Bartın',
      year: '',
      html: `<h1>Merhaba, ben Kerem.</h1>
<p>Ankara'da yaşayan, mobil ve web programlamaya odaklanan bir yazılım geliştiriciyim.</p>
<p>Bu oda şimdiye kadar yaptıklarımı saklıyor. Üç duvarı dolu. Dördüncüsü hâlâ boş.</p>
<p>Hikâye, doğduğum yerde, Karadeniz kıyısındaki Bartın'da başlıyor.</p>
<p class="hint"><em>Odada dolaşmak için kaydır. Etrafa bakmak için sürükle. Yakınlaşmak için bir objeye tıkla.</em></p>`,
    },
    code: {
      rail: 'İlk kod',
      year: '2018',
      html: `<h2>9. sınıf.</h2>
<p>İlk kod satırlarımı yazdım ve bir şey yerine oturdu. O günden beri bilgisayarda bir şeyler yapıyorum.</p>`,
    },
    guitar: {
      rail: 'Gitar',
      year: '2018–2022',
      html: `<h2>Sonra gitar.</h2>
<p>Lisede gitara tutuldum. Müzik hâlâ en büyük tutkum.</p>`,
    },
    ankara: {
      rail: 'Ankara',
      year: '2024',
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
      html: `<h2>Sonra gökyüzü.</h2>
<p>Ankara'nın denizi yok, ben de yukarı çıktım. Üniversitenin topluluğuyla yamaç paraşütüne başladım.</p>`,
    },
    lincoln: {
      rail: 'Lincoln, NH',
      year: '2025 yazı',
      html: `<h2>Sonra Amerika.</h2>
<p>İlk yılın sonunda Work and Travel ile Lincoln, New Hampshire'a gittim. Housekeeping, busser, houseman, aşçı. Biraz her şeyi yaptım.</p>
<p>Kazandığım her doların bir planı vardı: Avrupa.</p>`,
    },
    camera: {
      rail: 'Fotoğraf makinesi',
      year: '2026',
      html: `<h2>Sonra bir fotoğraf makinesi.</h2>
<p>Erasmus'tan önce bir fotoğraf makinesi aldım. Beni heyecanlandıran yeni hobiler denemek ve anılarımı saklamak istiyordum.</p>
<p>İki ay sonra arkadaşlarımın düğün fotoğrafçısıydım.</p>`,
    },
    munster: {
      rail: 'Münster',
      year: 'Nisan 2026',
      html: `<h2>Sonra Münster.</h2>
<p>Nisan 2026'da Erasmus için Almanya'da Münster'e gittim. Oradan Paris, Dubrovnik, Bari, Roma, Napoli, Barselona ve daha fazlası.</p>
<p>Yeni sporlar da denedim: bouldering, tenis ve sörf. Hayatımın en güzel zamanıydı.</p>`,
    },
    surf: {
      rail: 'San Vicente',
      year: '2026 yazı',
      html: `<h2>Sonra okyanus.</h2>
<p>Erasmus'un sonunda İspanya'da San Vicente'de bir sörf kampına gittim. Karadeniz'de doğdum, Atlantik'te dalga yakaladım. İnanılmazdı.</p>`,
    },
    now: {
      rail: 'Şimdi',
      year: 'Bugün',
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
    drums: 'Pratik pedi',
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
