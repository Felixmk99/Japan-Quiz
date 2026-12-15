// Trommelwirbel für die Siegerehrung: ein Taiko, im Browser erzeugt (keine Audiodatei).
// Kann der Browser keinen Ton (oder das Handy ist stumm), bleibt es eben still.

export const DRUM_ROLL_MS = 2600;

/** Ein Schlag: tiefer Ton, der schnell abfällt, dazu ein kurzes Rauschen vom Schlegel. */
function hit(audio, noise, at, volume, pitch, length = 0.35) {
  const body = audio.createOscillator();
  const bodyGain = audio.createGain();
  body.type = 'sine';
  body.frequency.setValueAtTime(pitch * 1.7, at);
  body.frequency.exponentialRampToValueAtTime(pitch * 0.7, at + length);
  bodyGain.gain.setValueAtTime(0.0001, at);
  bodyGain.gain.exponentialRampToValueAtTime(volume, at + 0.006);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  body.connect(bodyGain).connect(audio.destination);
  body.start(at);
  body.stop(at + length + 0.05);

  const slap = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const slapGain = audio.createGain();
  slap.buffer = noise;
  filter.type = 'lowpass';
  filter.frequency.value = 900;
  slapGain.gain.setValueAtTime(volume * 0.5, at);
  slapGain.gain.exponentialRampToValueAtTime(0.0001, at + 0.06);
  slap.connect(filter).connect(slapGain).connect(audio.destination);
  slap.start(at);
  slap.stop(at + 0.08);
}

/** Zeitpunkte der Schläge: erst gemächlich, dann immer dichter (in Sekunden ab Start). */
export function rollTimes(seconds) {
  const times = [];
  let time = 0;
  let gap = 0.17;
  while (time < seconds) {
    times.push(time);
    time += gap;
    gap = Math.max(0.05, gap * 0.9);
  }
  return times;
}

/** Spielt den Wirbel samt großem Schlusschlag („Don!“) und lässt das Handy mitbrummen. */
export function drumRoll(win, ms = DRUM_ROLL_MS) {
  const rollSeconds = ms / 1000 - 0.45;
  const times = rollTimes(rollSeconds);
  try {
    // Vibration im Takt: an, Pause, an, … (nur Android, iPhones ignorieren das)
    const pattern = times.slice(1).flatMap((time, i) => [25, Math.max(10, Math.round((time - times[i]) * 1000) - 25)]);
    win.navigator.vibrate?.([...pattern, 25, 280, 300]);
  } catch {
    // ohne Vibration
  }
  try {
    const AudioContext = win.AudioContext ?? win.webkitAudioContext;
    if (!AudioContext) return;
    const audio = new AudioContext();
    audio.resume?.();
    const noise = audio.createBuffer(1, Math.round(audio.sampleRate * 0.1), audio.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    const start = audio.currentTime + 0.05;
    times.forEach((time) => {
      hit(audio, noise, start + time, 0.15 + 0.45 * (time / rollSeconds), 95 + Math.random() * 20);
    });
    hit(audio, noise, start + rollSeconds + 0.3, 1, 60, 1.4);
    win.setTimeout(() => audio.close?.()?.catch?.(() => {}), ms + 2500);
  } catch {
    // ohne Ton
  }
}
