# Audio

| File | Autore | Fonte | Licenza | Verificata |
|---|---|---|---|---|
| `ambient.m4a` | isaiah658, «Ambient Relaxing Loop» | https://opengameart.org/content/ambient-relaxing-loop | CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/) | 3/12/2026, sulla pagina della fonte |

Ricavato da `Ambient-Loop-isaiah658.wav`: ridotto a mono, AAC 96 kbit/s con `afconvert`, e avvolto in mezzo secondo di sé stesso
(ultimi 0,5 s + loop di 1.080.932 campioni a 44,1 kHz + primi 0,5 s). `MUSIC` in `lib/sound.ts` ripete solo il tratto centrale,
così il ritardo aggiunto dal decodificatore non crea giunture. Se cambia il file, aggiornare `MUSIC.length`.

AAC invece di mp3/ogg: macOS non codifica mp3 senza strumenti esterni e AAC si decodifica in Safari, Chrome, Edge e Firefox.

Gli effetti sono sintetizzati (Web Audio, `lib/sound.ts`): nessun file.
