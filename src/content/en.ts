import type { Content } from './types';

const en: Content = {
  meta: {
    title: 'Kerem Karataş — developer, Ankara',
    description:
      "Kerem Karataş is a mobile and web developer based in Ankara, Turkey. Walk through a warm, lamp-lit room that holds his story so far — from the Black Sea to the Atlantic.",
  },
  ui: {
    soundOn: 'Sound on',
    soundOff: 'Sound off',
    soundOnAria: 'Sound on. Turn sound off',
    soundOffAria: 'Sound off. Turn sound on',
    langAria: 'Türkçeye geç',
    skip: 'Skip to contact',
    timelineAria: 'Timeline',
    loading: ['Turning on the lamp…', 'Dusting the shelves…', 'Tuning the guitar…', 'Pinning the map…'],
    loadingAria: 'Loading the room',
    enter: 'Enter the room',
    zoomBarAria: 'Objects you can look at closely',
    zoomSelect: 'Zoom in on…',
    done: 'Done',
    doneAria: 'Done, step back',
    emailLabel: 'Email',
    dragHint: 'Drag to look around',
    zoomHint: 'Click an object to zoom in',
    close: 'Close',
    interact: 'Try it',
    postcardNote: 'Wish you were here.',
    mapCities: 'Cities on the map',
    printsList: 'Prints on the line',
    pickUp: 'Pick up the camera',
    putDown: 'Put the camera down',
    cameraAria: 'Camera. Aim and take photos of the room',
    shutter: 'Take a photo',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    playback: 'View your photos',
    noPhotos: 'No photos yet',
    savePhoto: 'Save',
    deletePhoto: 'Delete',
    prevPhoto: 'Previous photo',
    nextPhoto: 'Next photo',
    backToShooting: 'Back to shooting',
    grid: 'Grid',
    flashLabel: 'Flash',
    flashAuto: 'Flash: auto',
    flashOff: 'Flash: off',
    cameraHint: 'Drag to aim · Scroll to zoom · WASD to walk · Space to shoot',
    cameraHintTouch: 'Drag to aim · Pinch to zoom · Tap the shutter',
    photoCount: 'Photo',
    camShutter: 'Shutter',
    camZoomIn: 'Zoom in (T)',
    camZoomOut: 'Zoom out (W)',
    camPlayback: 'Playback',
    camFlash: 'Flash',
    camGrid: 'Grid',
    camHintHeld: 'Press the shutter on top of the camera · Drag to look · Scroll to zoom · WASD to walk',
    camHintTouchHeld: 'Tap the shutter on top of the camera · Drag to look · Pinch to zoom',
    sticksTitle: 'Drumsticks',
    sticksHint: 'Click the drum to play · Edge sounds brighter · Rim for a click · Keys: F / J, D / K for rim',
    sticksHintTouch: 'Tap the drum to play · Edge sounds brighter · Tap the rim for a click',
    stickLeft: 'Left stick (F)',
    stickRight: 'Right stick (J)',
    stickRim: 'Rim shot (D / K)',
    putBack: 'Put it back',
    sip: 'Take a sip',
    pickWing: 'Fly the wing',
    wingTitle: 'Paraglider wing',
    wingHint: 'Keep the wing up in front of you · Move the mouse left / right (or A / D) to steer against the gusts',
    wingHintTouch: 'Keep the wing up in front of you · Hold the left or right side of the screen to steer',
    brakeLeft: 'Left brake (A)',
    brakeRight: 'Right brake (D)',
    inflate: 'Inflate',
    aloft: 'In the air',
    feetOff: 'Feet off the ground!',
    collapsed: 'Collapsed! Inflate it again',
    wearHelmet: 'Put on the helmet',
    removeHelmet: 'Take off the helmet',
    flightsLabel: 'Flights',
    flightTitle: 'Flight {n}',
    duration: 'Time',
    maxAlt: 'Max altitude',
    replay: 'Play again',
    kitingNote: 'No flight yet: the first day was ground handling, keeping the wing up over my head. You can try it too.',
    pickSticks: 'Pick up the sticks',
    tempo: 'Tempo',
    racketTitle: 'Tennis racket',
    racketHint: 'Move to keep the ball in the air · Click to serve',
    pickRacket: 'Pick up the racket',
    bounces: 'Bounces',
    best: 'Best',
    serve: 'Click to serve',
    missed: 'Dropped it!',
    useComputer: 'Use the computer',
    chordsLabel: 'Chords',
    playProgression: 'Play Am–F–C–G',
    credits: 'Credits',
    creditsModels: '3D models used under CC BY 4.0:',
    creditsOther: 'Textures and lighting from Poly Haven and ambientCG (CC0). Map data from Natural Earth (public domain). Photos are CC0 placeholders from Wikimedia Commons, StockSnap and Flickr.',
    by: 'by',
  },
  stops: {
    intro: {
      rail: 'Bartın',
      year: '',
      html: `<h1>Hi, I'm Kerem.</h1>
<p>I'm a developer based in Ankara, Turkey, focused on mobile and web development.</p>
<p>This room holds the things I've done so far. Three of its walls are full. The fourth is still empty.</p>
<p>It starts in Bartın, a small town on the Black Sea coast, where I was born.</p>
<p class="hint hint--mouse"><em>Scroll to walk around the room. Drag to look around. Click an object to zoom in. Some things you can pick up and use.</em></p>
<p class="hint hint--touch"><em>Swipe up to walk around the room. Drag to look around. Tap an object to zoom in. Some things you can pick up and use.</em></p>`,
    },
    code: {
      rail: 'First code',
      year: '2018',
      doc: { label: "kerem@hp-laptop: ~/first-code", meta: ["$ python hello.py", "Hello, world!"] },
      html: `<h2>9th grade.</h2>
<p>I wrote my first lines of code and something clicked. I've been building things on computers ever since.</p>`,
    },
    guitar: {
      rail: 'Guitar',
      year: '2018–2022',
      doc: { label: "Am · F · C · G", meta: ["e|----7---5------|", "B|--8------8-----|"] },
      html: `<h2>Then the guitar.</h2>
<p>In high school I fell for the guitar. Music is still my biggest passion.</p>`,
    },
    ankara: {
      rail: 'Ankara',
      year: '2024',
      doc: { label: "ANKARA UNIVERSITY · STUDENT ID", meta: ["CEIT · Computer Education & Instructional Technology", "Since 2024"] },
      html: `<h2>Then Ankara.</h2>
<ul>
<li><strong>2024:</strong> Moved to Ankara at 19 to study Computer Education and Instructional Technology at Ankara University.</li>
<li><strong>2024:</strong> Started learning the drums. I never got very good, but I can still play a little.</li>
<li><strong>2024–now:</strong> Working part-time on Ankara University's websites.</li>
</ul>`,
    },
    sky: {
      rail: 'Paragliding',
      year: '2024',
      doc: { label: "FLIGHT LOG", meta: ["DATE", "LAUNCH", "TIME", "ALT."] },
      html: `<h2>Then the sky.</h2>
<p>Ankara has no sea, so I went up instead. I started paragliding with the university club.</p>`,
    },
    lincoln: {
      rail: 'Lincoln, NH',
      year: 'Summer 2025',
      doc: { label: "TIME CARD · RIVERWALK RESORT", meta: ["IN 06:52", "OUT 15:04", "IN 17:30", "OUT 23:11"] },
      html: `<h2>Then America.</h2>
<p>After my first year, I went to Lincoln, New Hampshire on Work and Travel. Housekeeper, busser, houseman, cook. I did a bit of everything.</p>
<p>Every dollar had a plan: Europe.</p>`,
    },
    camera: {
      rail: 'Camera',
      year: '2026',
      doc: { label: "FUJI ▸ ROLL 01 ▸ 400", meta: ["12", "12A", "13", "13A"] },
      html: `<h2>Then a camera.</h2>
<p>Before Erasmus I bought a camera. I wanted new hobbies that excite me, and a way to keep my memories.</p>
<p>Two months later, I was the photographer at my friends' wedding.</p>`,
    },
    munster: {
      rail: 'Münster',
      year: 'April 2026',
      doc: { label: "BOARDING PASS", meta: ["FMO → CDG · DBV · BRI · FCO · NAP · BCN → SDR", "SEAT 17C", "GATE B4"] },
      html: `<h2>Then Münster.</h2>
<p>In April 2026 I moved to Münster, Germany for Erasmus. From there: Paris, Dubrovnik, Bari, Rome, Naples, Barcelona, and more.</p>
<p>I tried new sports too: bouldering, tennis, and surfing. It was the best time of my life.</p>`,
    },
    surf: {
      rail: 'San Vicente',
      year: 'Summer 2026',
      doc: { label: "SAN VICENTE SURF CAMP · 2026", meta: ["HIGH 06:12 · 3.4 m", "LOW 12:31 · 0.8 m", "HIGH 18:40 · 3.6 m"] },
      html: `<h2>Then the ocean.</h2>
<p>At the end of Erasmus I went to a surf camp in San Vicente, Spain. Born on the Black Sea, catching waves on the Atlantic. Unbelievable.</p>`,
    },
    now: {
      rail: 'Now',
      year: 'Now',
      doc: { label: "now.ts", meta: [] },
      html: `<h2>Now.</h2>
<p>I'm back home in Ankara, focused on software again, mainly mobile and web development. My goal: get really good at what I do, and turn the freedom I've had so far into much more of it.</p>`,
    },
    future: {
      rail: 'Next',
      year: '',
      html: `<h2>This wall is still empty.</h2>
<p>I don't know what comes next. But looking back at these memories makes me hopeful about what's ahead.</p>
<p class="contact-title"><strong>Get in touch:</strong></p>
<div class="contact" data-contact></div>`,
    },
  },
  objects: {
    'blacksea-photo': 'Black Sea photo',
    'pebble-jar': 'Jar of pebbles',
    'old-laptop': 'Old HP laptop',
    telecaster: 'Telecaster',
    'chord-sheets': 'Chord sheets',
    'picks-capo': 'Picks and capo',
    'student-id': 'Student ID',
    drums: 'Snare drum',
    wing: 'Paraglider wing',
    helmet: 'Helmet',
    logbook: 'Flight logbook',
    'name-tag': 'Name tag and apron',
    'tip-jar': 'Tip jar',
    'mountains-photo': 'White Mountains',
    timecards: 'Time cards',
    xs10: 'Fujifilm X-S10',
    prints: 'Prints',
    'europe-map': 'Europe map',
    tickets: 'Tickets and souvenirs',
    climbing: 'Climbing shoes',
    racket: 'Tennis racket',
    surfboard: 'Surfboard',
    wetsuit: 'Wetsuit',
    macbook: 'MacBook Pro',
    lamp: 'Desk lamp',
    mug: 'Coffee mug',
    window: 'Window',
  },
};

export default en;
