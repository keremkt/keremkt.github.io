# Sounds

All sounds are synthesized in the browser for now (`src/audio.ts`). To use a
recording instead, put a file here with one of these names and add it to
`SOUND_FILES` in `src/audio.ts` (for example `'guitar-strum': 'sounds/guitar-strum.mp3'`).

| Name | When it plays |
|---|---|
| `guitar-strum` | Clicking the Telecaster, dragging across the strings (the chord sheet and the MacBook's Music app strum Am–F–C–G with the same synth) |
| `guitar-note` | A single string (zoomed in on the guitar), the picks |
| `snare` | The snare drum (playing it with the sticks varies loudness and tone unless a recording is used) |
| `snare-rim` | A stick on the snare's metal rim |
| `ball-hit` | The tennis ball on the racket strings |
| `ball-bounce` | The tennis ball on the floor |
| `button` | Pressing a button on the camera |
| `wind` | The paraglider wing |
| `gust` | Gusts while flying the wing |
| `inflate` | The wing filling with air |
| `vario` | The variometer beep (flying the wing, replaying a flight) |
| `sip` | A sip of coffee |
| `coins` | The tip jar |
| `shutter` | The camera |
| `waves` | The surfboard |
| `pebbles` | The jar of Black Sea pebbles |
| `lamp-click` | Switching the desk lamp |
| `key` | Typing on the laptops |
| `paper` | Logbook, tickets, time cards, postcards and prints |
| `ui-tick` | Turning sound on |

MP3 or OGG, mono is fine, keep each under ~200 KB.
