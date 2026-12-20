import fs from 'node:fs';
import path from 'node:path';

// Generates 8 original, gentle, loopable CC0 ambient instrumental WAV tracks
// directly into frontend/public/audio/library/ (22.05kHz mono 16-bit PCM).
const SAMPLE_RATE = 22050;
const DURATION_SECONDS = 16;
const NUM_SAMPLES = SAMPLE_RATE * DURATION_SECONDS;

const outDir = path.resolve(process.cwd(), '../frontend/public/audio/library');
fs.mkdirSync(outDir, { recursive: true });

const TRACKS = [
  { file: 'velvet-horizon.wav', chords: [[261.63, 329.63, 392.0], [220.0, 261.63, 329.63], [174.61, 220.0, 261.63], [196.0, 246.94, 293.66]], waveform: 'sine', tempo: 1.0 },
  { file: 'ivory-vows.wav', chords: [[293.66, 369.99, 440.0], [246.94, 293.66, 369.99], [196.0, 246.94, 293.66], [220.0, 277.18, 329.63]], waveform: 'soft', tempo: 0.9 },
  { file: 'shonar-dhaka.wav', chords: [[261.63, 329.63, 392.0, 493.88], [293.66, 392.0, 440.0], [261.63, 329.63, 392.0], [196.0, 293.66, 392.0]], waveform: 'bansuri', tempo: 0.85 },
  { file: 'champagne-keys.wav', chords: [[329.63, 392.0, 493.88], [293.66, 369.99, 440.0], [261.63, 329.63, 392.0], [246.94, 329.63, 392.0]], waveform: 'piano', tempo: 1.2 },
  { file: 'salon-strings.wav', chords: [[220.0, 261.63, 329.63], [196.0, 246.94, 293.66], [174.61, 220.0, 261.63], [164.81, 196.0, 246.94]], waveform: 'strings', tempo: 0.75 },
  { file: 'marigold-lights.wav', chords: [[329.63, 415.3, 493.88], [277.18, 329.63, 415.3], [220.0, 277.18, 329.63], [246.94, 311.13, 369.99]], waveform: 'pluck', tempo: 1.4 },
  { file: 'starlit-courtyard.wav', chords: [[196.0, 246.94, 293.66, 369.99], [164.81, 196.0, 246.94, 329.63], [146.83, 196.0, 246.94, 293.66], [130.81, 196.0, 246.94, 329.63]], waveform: 'pad', tempo: 0.65 },
  { file: 'golden-wish.wav', chords: [[261.63, 329.63, 392.0], [196.0, 246.94, 293.66], [220.0, 261.63, 329.63], [174.61, 220.0, 261.63]], waveform: 'celesta', tempo: 1.3 },
];

function writeWav(filePath, samples) {
  const dataSize = samples.length * 2;
  const buffer = Buffer.alloc(44 + dataSize);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }
  fs.writeFileSync(filePath, buffer);
}

for (const track of TRACKS) {
  const samples = new Float32Array(NUM_SAMPLES);
  const chordLen = NUM_SAMPLES / track.chords.length;

  for (let i = 0; i < NUM_SAMPLES; i++) {
    const t = i / SAMPLE_RATE;
    const chordIdx = Math.min(track.chords.length - 1, Math.floor(i / chordLen));
    const localT = (i % chordLen) / SAMPLE_RATE;
    const localFrac = (i % chordLen) / chordLen;
    const chord = track.chords[chordIdx];

    // Smooth fade per chord + seamless loop envelope
    const chordEnv = Math.sin(Math.min(1, localFrac * 1.15) * Math.PI);
    const loopFade = Math.min(1, i / (SAMPLE_RATE * 0.4), (NUM_SAMPLES - i) / (SAMPLE_RATE * 0.4));

    let value = 0;
    for (let n = 0; n < chord.length; n++) {
      const freq = chord[n];
      const base = Math.sin(2 * Math.PI * freq * t);
      const harmonic = Math.sin(2 * Math.PI * freq * 2 * t) * 0.2;
      const shimmer = Math.sin(2 * Math.PI * freq * 3 * t) * 0.06;

      let env = chordEnv;
      if (track.waveform === 'piano' || track.waveform === 'celesta' || track.waveform === 'pluck') {
        const arpDelay = n * 0.28;
        const dt = Math.max(0, localT - arpDelay);
        env = localT >= arpDelay ? Math.exp(-dt * (track.waveform === 'pluck' ? 2.6 : 1.4)) : 0;
      } else if (track.waveform === 'bansuri') {
        const vibrato = 1 + 0.006 * Math.sin(2 * Math.PI * 4.5 * t);
        value += Math.sin(2 * Math.PI * freq * vibrato * t) * 0.22 * chordEnv;
        continue;
      }

      value += (base + harmonic + (track.waveform === 'celesta' ? shimmer : 0)) * env * 0.16;
    }

    // Soft warm bass root
    const bass = Math.sin(2 * Math.PI * (chord[0] / 2) * t) * chordEnv * 0.12;
    samples[i] = (value + bass) * loopFade * 0.72;
  }

  writeWav(path.join(outDir, track.file), samples);
}

console.log(`Generated ${TRACKS.length} original CC0 ambient tracks in ${outDir}`);
