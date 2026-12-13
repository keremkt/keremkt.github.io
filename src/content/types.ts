export const STOP_IDS = [
  'intro',
  'code',
  'guitar',
  'ankara',
  'sky',
  'lincoln',
  'camera',
  'munster',
  'surf',
  'now',
  'future',
] as const;

export type StopId = (typeof STOP_IDS)[number];

export type Lang = 'en' | 'tr';

export interface StopText {
  /** Short label for the timeline rail. */
  rail: string;
  /** Year shown on the rail (empty = none). */
  year: string;
  /** Trusted HTML for the document box. */
  html: string;
  /** Decorative text printed on the period "document" (header line and small print). */
  doc?: { label?: string; meta?: string[] };
}

export interface Content {
  meta: {
    title: string;
    description: string;
  };
  ui: {
    soundOn: string;
    soundOff: string;
    soundOnAria: string;
    soundOffAria: string;
    langAria: string;
    skip: string;
    timelineAria: string;
    loading: string[];
    loadingAria: string;
    enter: string;
    zoomBarAria: string;
    zoomSelect: string;
    done: string;
    doneAria: string;
    emailLabel: string;
    dragHint: string;
    zoomHint: string;
    close: string;
    interact: string;
    postcardNote: string;
    mapCities: string;
    printsList: string;
    credits: string;
    camShutter: string;
    camZoomIn: string;
    camZoomOut: string;
    camPlayback: string;
    camFlash: string;
    camGrid: string;
    camHintHeld: string;
    camHintTouchHeld: string;
    sticksTitle: string;
    sticksHint: string;
    sticksHintTouch: string;
    pickSticks: string;
    recordsLabel: string;
    dragRecordHint: string;
    dragBackHint: string;
    putOnRecord: string;
    nowPlaying: string;
    playMusic: string;
    pauseMusic: string;
    nextRecord: string;
    liftNeedle: string;
    pickRecord: string;
    noSong: string;
    playerAria: string;
    goToGramophone: string;
    loadingRecord: string;
    pickWing: string;
    wingTitle: string;
    wingHint: string;
    wingHintTouch: string;
    brakeLeft: string;
    brakeRight: string;
    inflate: string;
    aloft: string;
    feetOff: string;
    collapsed: string;
    wearHelmet: string;
    removeHelmet: string;
    flightsLabel: string;
    flightTitle: string;
    duration: string;
    maxAlt: string;
    replay: string;
    kitingNote: string;
    sip: string;
    putBack: string;
    stickLeft: string;
    stickRight: string;
    stickRim: string;
    tempo: string;
    racketTitle: string;
    racketHint: string;
    pickRacket: string;
    bounces: string;
    best: string;
    serve: string;
    missed: string;
    useComputer: string;
    chordsLabel: string;
    playProgression: string;
    pickUp: string;
    putDown: string;
    cameraAria: string;
    shutter: string;
    zoomIn: string;
    zoomOut: string;
    playback: string;
    noPhotos: string;
    savePhoto: string;
    deletePhoto: string;
    prevPhoto: string;
    nextPhoto: string;
    backToShooting: string;
    grid: string;
    flashLabel: string;
    flashAuto: string;
    flashOff: string;
    cameraHint: string;
    cameraHintTouch: string;
    photoCount: string;
    creditsModels: string;
    creditsOther: string;
    by: string;
  };
  stops: Record<StopId, StopText>;
  /** Labels for zoomable objects, keyed by object id. */
  objects: Record<string, string>;
}
