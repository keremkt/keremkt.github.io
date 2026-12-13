import type { Lang } from './types';

/**
 * Texts for the two computers you can use in the room: the old HP laptop
 * (high school, 2018) and today's MacBook. Facts come from docs/STORY.md.
 */
export interface ComputerText {
  close: string;
  // old laptop
  start: string;
  shutDown: string;
  pythonShell: string;
  notesFile: string;
  notesName: string;
  oldNotes: string;
  pyBanner: string;
  pyHelp: string;
  pyZen: string;
  // macbook
  terminal: string;
  notes: string;
  photos: string;
  contact: string;
  music: string;
  termWelcome: string;
  termHelp: string;
  termNotFound: string;
  whoami: string;
  files: Record<string, string>;
  sudo: string;
  lampOn: string;
  lampOff: string;
  playing: string;
  nowNote: string;
  todoNote: string;
  photosEmpty: string;
  photosCount: string;
  contactIntro: string;
  musicIntro: string;
  musicPlay: string;
}

const en: ComputerText = {
  close: 'Close computer',
  start: 'Start',
  shutDown: 'Shut down',
  pythonShell: 'Python Shell',
  notesFile: 'notes.txt',
  notesName: 'notes.txt - Notepad',
  oldNotes: `TO DO
- finish the python tutorial (chapter 3: loops)
- new strings for the guitar
- learn the intro of a song properly
- make a game?? (snake first)

IDEAS
- a program that tells me which chord this is
- a website about Bartın`,
  pyBanner: 'Python 3.6 (2018)\nType "help", "copyright", "credits" or "license" for more information.',
  pyHelp: 'Try: print("Hello, world!"), 2 + 2, name = "Kerem", print(name), import this, exit()',
  pyZen: 'Beautiful is better than ugly.\nSimple is better than complex.\nReadability counts.\nNow is better than never.',
  terminal: 'Terminal',
  notes: 'Notes',
  photos: 'Photos',
  contact: 'Contact',
  music: 'Music',
  termWelcome: "Last login: today on ttys001\nType 'help' to see what you can do.",
  termHelp: `help        this list
whoami      who is this
ls          list files
cat <file>  show a file (try: cat about.txt)
photos      the photos you took in the room
contact     how to reach me
play        play the chords from the guitar stop
lamp        switch the desk lamp
date        today's date
clear       clear the screen
exit        close the terminal`,
  termNotFound: 'command not found',
  whoami: 'kerem: developer in Ankara, mobile and web.',
  files: {
    'about.txt': `Born in Bartın, on the Black Sea coast.
2018  first lines of code, 9th grade
      the guitar, through high school
2024  Ankara: Computer Education and Instructional Technology,
      Ankara University; drums; paragliding with the club;
      part-time on the university's websites
2025  Work and Travel in Lincoln, New Hampshire
2026  a camera; Erasmus in Münster; surfing in San Vicente`,
    'now.txt': `Back home in Ankara, focused on software again:
mainly mobile and web development.
Goal: get really good at what I do, and turn the freedom
I've had so far into much more of it.`,
    'next.txt': `(empty)
This wall is still empty. That's the point.`,
  },
  sudo: 'Nice try.',
  lampOn: 'Desk lamp on.',
  lampOff: 'Desk lamp off.',
  playing: '♪ Am  F  C  G',
  nowNote: `Now
Back home in Ankara, focused on software again: mainly mobile and web development.

The goal: get really good at what I do, and turn the freedom I've had so far into much more of it.`,
  todoNote: `Ideas
• Put my own photos in this room
• Record my own guitar for the sound
• Fill the empty wall, one day`,
  photosEmpty: 'No photos yet. Pick up the camera on the shelf, take a few, and they will show up here.',
  photosCount: '{n} photos taken in this room',
  contactIntro: 'Say hello:',
  musicIntro: 'The four chords from the chord sheet on the first wall.',
  musicPlay: 'Play',
};

const tr: ComputerText = {
  close: 'Bilgisayarı kapat',
  start: 'Başlat',
  shutDown: 'Bilgisayarı kapat',
  pythonShell: 'Python Kabuğu',
  notesFile: 'notlar.txt',
  notesName: 'notlar.txt - Not Defteri',
  oldNotes: `YAPILACAKLAR
- python dersini bitir (3. bölüm: döngüler)
- gitara yeni tel
- bir şarkının girişini düzgünce öğren
- oyun yap?? (önce yılan)

FİKİRLER
- çalınan akoru söyleyen bir program
- Bartın hakkında bir web sitesi`,
  pyBanner: 'Python 3.6 (2018)\nDaha fazla bilgi için "help", "copyright", "credits" ya da "license" yaz.',
  pyHelp: 'Dene: print("Merhaba, dünya!"), 2 + 2, ad = "Kerem", print(ad), import this, exit()',
  pyZen: 'Güzel, çirkinden iyidir.\nBasit, karmaşıktan iyidir.\nOkunabilirlik önemlidir.\nŞimdi, hiçbir zamandan iyidir.',
  terminal: 'Terminal',
  notes: 'Notlar',
  photos: 'Fotoğraflar',
  contact: 'İletişim',
  music: 'Müzik',
  termWelcome: "Son giriş: bugün, ttys001\nNeler yapabileceğini görmek için 'help' yaz.",
  termHelp: `help        bu liste
whoami      bu kim
ls          dosyaları listele
cat <dosya> dosyayı göster (dene: cat hakkimda.txt)
photos      odada çektiğin fotoğraflar
contact     bana nasıl ulaşılır
play        gitar durağındaki akorları çal
lamp        masa lambasını aç/kapat
date        bugünün tarihi
clear       ekranı temizle
exit        terminali kapat`,
  termNotFound: 'komut bulunamadı',
  whoami: 'kerem: Ankara\'da geliştirici, mobil ve web.',
  files: {
    'hakkimda.txt': `Karadeniz kıyısında, Bartın'da doğdum.
2018  ilk kod satırları, 9. sınıf
      lise boyunca gitar
2024  Ankara: Ankara Üniversitesi, Bilgisayar ve Öğretim
      Teknolojileri Eğitimi; bateri; kulüple yamaç paraşütü;
      üniversitenin web sitelerinde yarı zamanlı iş
2025  Lincoln, New Hampshire'da Work and Travel
2026  bir fotoğraf makinesi; Münster'de Erasmus; San Vicente'de sörf`,
    'simdi.txt': `Ankara'ya, evime döndüm ve yeniden yazılıma odaklandım:
özellikle mobil ve web programlama.
Hedef: işimde gerçekten iyi olmak ve şimdiye kadar
sahip olduğum özgürlüğü katlamak.`,
    'sonra.txt': `(boş)
Bu duvar hâlâ boş. Olay da bu.`,
  },
  sudo: 'İyi denemeydi.',
  lampOn: 'Masa lambası açık.',
  lampOff: 'Masa lambası kapalı.',
  playing: '♪ Am  F  C  G',
  nowNote: `Şimdi
Ankara'ya, evime döndüm ve yeniden yazılıma odaklandım: özellikle mobil ve web programlama.

Hedef: işimde gerçekten iyi olmak ve şimdiye kadar sahip olduğum özgürlüğü katlamak.`,
  todoNote: `Fikirler
• Bu odaya kendi fotoğraflarımı koy
• Ses için kendi gitarımı kaydet
• Bir gün boş duvarı doldur`,
  photosEmpty: 'Henüz fotoğraf yok. Raftaki fotoğraf makinesini al, birkaç kare çek; burada görünecekler.',
  photosCount: 'Bu odada çekilen {n} fotoğraf',
  contactIntro: 'Merhaba de:',
  musicIntro: 'İlk duvardaki akor kâğıdından dört akor.',
  musicPlay: 'Çal',
};

export const COMPUTER_TEXT: Record<Lang, ComputerText> = { en, tr };
