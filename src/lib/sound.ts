import { midiToFreq, parseSymbol, voiceChord } from "@/lib/theory";

export type PlayChord = { name: string; bars: number; pcs: number[] };
export type PlaySection = { chords: PlayChord[]; times: number };

export type PlayHandle = { stop: () => void };

function scheduleChord(ctx: AudioContext, pcs: number[], time: number, duration: number) {
  const midis = voiceChord(pcs);
  midis.forEach((midi, index) => {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.value = midiToFreq(midi);
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2200, time);
    filter.frequency.exponentialRampToValueAtTime(900, time + duration);
    const start = time + index * 0.018;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.09, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + Math.max(0.12, duration * 0.92));
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.05);
  });
}

export function playChart(
  sections: PlaySection[],
  bpm: number,
  onSection: (index: number) => void,
): PlayHandle {
  const ctx = new AudioContext();
  void ctx.resume();
  const timers: number[] = [];
  let stopped = false;
  const beat = 60 / bpm;
  let cursor = ctx.currentTime + 0.06;
  sections.forEach((section, index) => {
    const sectionStart = cursor;
    timers.push(
      window.setTimeout(
        () => {
          if (!stopped) onSection(index);
        },
        Math.max(0, (sectionStart - ctx.currentTime) * 1000),
      ),
    );
    for (let rep = 0; rep < section.times; rep += 1) {
      for (const chord of section.chords) {
        const pcs = chord.pcs.length ? chord.pcs : nameToPcs(chord.name);
        const duration = Math.max(0.12, chord.bars * 4 * beat);
        scheduleChord(ctx, pcs, cursor, duration * 0.92);
        cursor += duration;
      }
    }
  });
  timers.push(
    window.setTimeout(
      () => {
        if (!stopped) onSection(-1);
        void ctx.close();
      },
      Math.max(0, (cursor - ctx.currentTime) * 1000 + 40),
    ),
  );
  return {
    stop() {
      stopped = true;
      timers.forEach((id) => window.clearTimeout(id));
      void ctx.close();
    },
  };
}

function nameToPcs(name: string): number[] {
  const { pc, suffix } = parseSymbol(name);
  if (suffix.startsWith("m7")) return [0, 3, 7, 10].map((n) => (pc + n) % 12);
  if (suffix.startsWith("°") || suffix.startsWith("dim")) return [0, 3, 6].map((n) => (pc + n) % 12);
  if (suffix.startsWith("m")) return [0, 3, 7].map((n) => (pc + n) % 12);
  if (suffix.startsWith("7")) return [0, 4, 7, 10].map((n) => (pc + n) % 12);
  return [0, 4, 7].map((n) => (pc + n) % 12);
}

export function playPitch(freq: number, seconds = 1.6): PlayHandle {
  const ctx = new AudioContext();
  void ctx.resume();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  const now = ctx.currentTime;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + seconds + 0.02);
  const timer = window.setTimeout(() => void ctx.close(), seconds * 1000 + 80);
  return {
    stop() {
      window.clearTimeout(timer);
      void ctx.close();
    },
  };
}

export function detectPitch(buf: Float32Array, sampleRate: number): number | null {
  const n = buf.length;
  let energy = 0;
  for (let i = 0; i < n; i += 1) energy += buf[i] * buf[i];
  if (energy / n < 0.00008) return null;
  const minLag = Math.max(2, Math.floor(sampleRate / 520));
  const maxLag = Math.min(n - 2, Math.floor(sampleRate / 55));
  if (maxLag <= minLag) return null;
  const scores = new Float64Array(maxLag + 2);
  scores.fill(Number.POSITIVE_INFINITY);
  let best = Number.POSITIVE_INFINITY;
  for (let lag = minLag; lag <= maxLag; lag += 1) {
    let sum = 0;
    const limit = n - lag;
    for (let i = 0; i < limit; i += 1) {
      const d = buf[i] - buf[i + lag];
      sum += d * d;
    }
    const norm = sum / limit;
    scores[lag] = norm;
    if (norm < best) best = norm;
  }
  const mean = energy / n;
  const threshold = mean * 0.12;
  if (best > threshold) return null;
  let bestLag = -1;
  for (let lag = minLag; lag <= maxLag; lag += 1) {
    if (scores[lag] <= threshold && scores[lag] <= scores[lag - 1] && scores[lag] <= (scores[lag + 1] ?? Infinity)) {
      bestLag = lag;
      break;
    }
  }
  if (bestLag < 0) return null;
  const prev = scores[bestLag - 1] ?? scores[bestLag];
  const next = scores[bestLag + 1] ?? scores[bestLag];
  const denom = prev - 2 * scores[bestLag] + next;
  const shift = denom === 0 ? 0 : (prev - next) / (2 * denom);
  const period = bestLag + (Number.isFinite(shift) ? Math.max(-0.5, Math.min(0.5, shift)) : 0);
  const freq = sampleRate / period;
  if (freq < 55 || freq > 540) return null;
  return freq;
}

export function describePitch(freq: number): { name: string; octave: number; cents: number; midi: number } {
  const midi = Math.round(69 + 12 * Math.log2(freq / 440));
  const ref = 440 * 2 ** ((midi - 69) / 12);
  const cents = Math.round(1200 * Math.log2(freq / ref));
  const names = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const pc = ((midi % 12) + 12) % 12;
  return { name: names[pc], octave: Math.floor(midi / 12) - 1, cents, midi };
}

export const STRINGS = [
  { id: "E2", name: "E", octave: "2", freq: 82.41 },
  { id: "A2", name: "A", octave: "2", freq: 110 },
  { id: "D3", name: "D", octave: "3", freq: 146.83 },
  { id: "G3", name: "G", octave: "3", freq: 196 },
  { id: "B3", name: "B", octave: "3", freq: 246.94 },
  { id: "E4", name: "E", octave: "4", freq: 329.63 },
] as const;
