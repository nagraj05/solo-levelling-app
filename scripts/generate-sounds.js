/**
 * Synthesizes the System sound effects into assets/sounds. Run: node scripts/generate-sounds.js
 * Timing follows src/components/system-window.tsx: line at 0 ms, open at 120 ms, reward at 290 ms.
 */
const fs = require('fs');
const path = require('path');

const RATE = 44100;
const TAU = Math.PI * 2;
const OPEN = 0.12;
const REWARD = 0.29;

// Fixed seed, so every run produces identical files.
let seed = 7;
const noise = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed / 2147483647) * 2 - 1;
};

function track(seconds) {
  const data = new Float64Array(Math.round(seconds * RATE));
  const add = (start, length, sample) => {
    const from = Math.round(start * RATE);
    const count = Math.min(Math.round(length * RATE), data.length - from);
    for (let i = 0; i < count; i++) data[from + i] += sample(i / RATE, i / count);
  };

  return {
    data,
    /** Glassy bell. */
    bell(start, freq, gain, length = 0.9) {
      add(start, length, (t, p) => {
        const attack = Math.min(1, t / 0.004);
        const shimmer = Math.sin(TAU * freq * 2.76 * t) * 1.4 * Math.exp(-t * 14);
        const body = Math.sin(TAU * freq * t + shimmer) + 0.35 * Math.sin(TAU * freq * 2.003 * t);
        return gain * attack * Math.exp(-t * 5.5) * (1 - p) * body;
      });
    },
    /** Rush of air that rises in brightness. */
    whoosh(start, length, gain) {
      let low = 0;
      add(start, length, (t, p) => {
        const cutoff = 0.04 + 0.4 * p;
        low += cutoff * (noise() - low);
        return gain * Math.sin(Math.PI * p) ** 2 * low;
      });
    },
    /** Deep hit that drops in pitch. */
    boom(start, gain, length = 0.8) {
      let phase = 0;
      add(start, length, (t, p) => {
        phase += (TAU * (48 + 90 * Math.exp(-t * 18))) / RATE;
        return gain * Math.min(1, t / 0.003) * Math.exp(-t * 6) * (1 - p) * Math.tanh(1.8 * Math.sin(phase));
      });
    },
    /** Blade through air: bright noise with a short metallic ring. */
    cut(start, length, gain) {
      let low = 0;
      add(start, length, (t, p) => {
        low += (0.5 - 0.35 * p) * (noise() - low);
        return gain * Math.sin(Math.PI * Math.sqrt(p)) ** 2 * (noise() - low) * 0.6;
      });
      add(start + length * 0.3, 0.4, (t, p) => {
        const ring = Math.sin(TAU * 3140 * t) + 0.6 * Math.sin(TAU * 4710 * t) + 0.4 * Math.sin(TAU * 6230 * t);
        return gain * 0.16 * Math.min(1, t / 0.002) * Math.exp(-t * 16) * (1 - p) * ring;
      });
    },
    /** Tone that climbs in pitch and loudness. */
    riser(start, length, from, to, gain) {
      let phase = 0;
      add(start, length, (t, p) => {
        phase += (TAU * from * (to / from) ** p) / RATE;
        const throb = 0.75 + 0.25 * Math.sin(TAU * (5 + 14 * p) * t);
        return gain * p ** 1.6 * throb * (Math.sin(phase) + 0.5 * Math.sin(2.01 * phase) + 0.3 * Math.sin(3 * phase));
      });
    },
    /** Slow, wide synth chord. */
    pad(start, length, freqs, gain) {
      add(start, length, (t, p) => {
        const envelope = Math.min(1, p / 0.25) * Math.min(1, (1 - p) / 0.5);
        let sum = 0;
        for (const f of freqs) {
          for (const detune of [0.997, 1.003]) {
            const a = TAU * f * detune * t;
            sum += Math.sin(a) + 0.4 * Math.sin(2 * a) + 0.18 * Math.sin(3 * a);
          }
        }
        return (gain * envelope * sum) / freqs.length;
      });
    },
  };
}

function save(name, { data }, peak) {
  const max = data.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  const fade = Math.round(0.02 * RATE);
  const wav = Buffer.alloc(44 + data.length * 2);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(36 + data.length * 2, 4);
  wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(RATE, 24);
  wav.writeUInt32LE(RATE * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(data.length * 2, 40);
  data.forEach((value, i) => {
    const tail = Math.min(1, (data.length - 1 - i) / fade);
    wav.writeInt16LE(Math.round((value / max) * peak * tail * 32767), 44 + i * 2);
  });
  fs.writeFileSync(path.join(__dirname, '..', 'assets', 'sounds', `${name}.wav`), wav);
}

const note = { E3: 164.81, B3: 246.94, E4: 329.63, B4: 493.88, E5: 659.26, Gs5: 830.61, B5: 987.77, E6: 1318.51, Gs6: 1661.22, B6: 1975.53 };

const quest = track(1.1);
quest.whoosh(0, 0.2, 1.2);
quest.bell(OPEN, note.E5, 0.4, 0.7);
quest.bell(REWARD, note.B5, 0.5, 0.8);
quest.bell(REWARD + 0.07, note.E6, 0.42, 0.7);
save('quest', quest, 0.7);

const level = track(2);
level.whoosh(0, 0.3, 1.4);
level.boom(OPEN, 0.7);
[note.E5, note.Gs5, note.B5, note.E6].forEach((freq, i) => level.bell(REWARD + i * 0.085, freq, 0.42, 1.1));
level.pad(REWARD, 1.6, [note.E4, note.B4, note.Gs5], 0.16);
level.bell(REWARD + 0.42, note.Gs6, 0.3, 1);
save('level', level, 0.8);

const rank = track(2.8);
rank.whoosh(0, 0.35, 1.6);
rank.boom(OPEN, 1);
rank.boom(REWARD + 0.35, 1.1, 1.2);
rank.pad(OPEN, 2.5, [note.E3, note.B3, note.E4], 0.24);
[note.E5, note.B5, note.E6, note.Gs6, note.B6].forEach((freq, i) => rank.bell(REWARD + 0.35 + i * 0.09, freq, 0.36, 1.4));
save('rank', rank, 0.85);

const undo = track(0.35);
undo.bell(0, note.B4, 0.4, 0.2);
undo.bell(0.08, note.E4, 0.4, 0.26);
save('undo', undo, 0.4);

// Name accepted: a soft click of air, then a rising pair.
const confirm = track(0.8);
confirm.whoosh(0, 0.12, 0.8);
confirm.bell(0.03, note.B4, 0.35, 0.4);
confirm.bell(0.13, note.E5, 0.45, 0.6);
confirm.bell(0.13, note.B5, 0.18, 0.6);
save('confirm', confirm, 0.6);

// Two cuts, in time with the slashes in src/components/avatar-picker.tsx.
const slash = track(0.65);
slash.cut(0.05, 0.16, 1);
slash.cut(0.18, 0.2, 1.2);
save('slash', slash, 0.6);

// Power building for 900 ms until the flash in src/components/awakening-scenes.tsx.
const charge = track(1);
charge.riser(0, 0.95, 70, 420, 0.5);
charge.whoosh(0.15, 0.85, 1.1);
save('charge', charge, 0.7);

// Penalty issued: a heavy hit under two falling notes.
const penalty = track(1.5);
penalty.boom(OPEN, 1, 1.1);
penalty.pad(OPEN, 1.3, [note.E3, 174.61], 0.22);
penalty.bell(REWARD, note.B4, 0.3, 0.7);
penalty.bell(REWARD + 0.2, 349.23, 0.36, 0.9);
save('penalty', penalty, 0.75);

// Five days light up, then the flame catches. Timed to src/components/streak-page.tsx.
const streak = track(2.9);
[note.E4, note.B4, note.E5, note.Gs5, note.B5].forEach((freq, i) => streak.bell(0.35 + i * 0.18, freq, 0.34, 0.5));
streak.whoosh(1.05, 0.6, 1.8);
streak.boom(1.4, 0.8);
streak.pad(1.4, 1.4, [note.E4, note.B4, note.Gs5], 0.18);
[note.E5, note.B5, note.E6].forEach((freq, i) => streak.bell(1.42 + i * 0.07, freq, 0.36, 1.1));
save('streak', streak, 0.8);

// The order is given, the shadow climbs out of the smoke, and its eyes open at 2300 ms. Timed to src/components/arise-page.tsx.
const arise = track(4.4);
arise.boom(0, 0.8, 1);
arise.whoosh(0.3, 2, 2.2);
arise.riser(0.6, 1.68, 41, 165, 0.5);
arise.pad(0.4, 2.2, [82.41, 123.47, 130.81], 0.2);
arise.boom(2.3, 1.3, 1.4);
arise.cut(2.28, 0.25, 0.7);
arise.pad(2.3, 2.1, [82.41, note.E3, 196, note.B3], 0.3);
[note.E4, 392, note.B4, note.E5].forEach((freq, i) => arise.bell(2.36 + i * 0.09, freq, 0.26, 1.5));
save('arise', arise, 0.85);
