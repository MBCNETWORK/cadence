import { emotionById, genreById, numeralsFor, type Genre } from "@/lib/catalog";
import {
  keyById,
  pcsFromName,
  pretty,
  scaleById,
  scaleNotes,
  soloIdeas,
  spellRoman,
  transposeName,
  type DegreeNote,
  type KeyDef,
  type ScaleDef,
  type SoloIdea,
} from "@/lib/theory";

export type ChartChord = {
  roman: string;
  name: string;
  bars: number;
  pcs: number[];
};

export type ChartSection = {
  name: string;
  bars: number;
  times: number;
  chords: ChartChord[];
  playing: string;
  bass?: string;
  guitarOut: boolean;
  lift?: string;
};

export type Song = {
  emotionId: string;
  genreId: string;
  keyId: string;
  scaleId: string;
  variantName: string;
  bpm: number;
  about: string;
  seconds: number;
  sections: ChartSection[];
  advice: string;
  keyMood: string;
  notes: DegreeNote[];
  ideas: SoloIdea[];
  dominant: string;
  scaleName: string;
  keyName: string;
  genreLabel: string;
  emotionLabel: string;
};

export type GenInput = {
  emotionId: string;
  genreId: string;
  keyId: string;
  scaleId: string;
  seed: number;
};

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function spread(total: number, count: number): number[] {
  if (count <= 0) return [];
  const base = Math.floor(total / count);
  const out = Array.from({ length: count }, () => base);
  let rem = total - base * count;
  let i = 0;
  while (rem > 0) {
    out[i % count] += 1;
    rem -= 1;
    i += 1;
  }
  return out;
}

function buildSection(
  slot: Genre["variants"][number]["slots"][number],
  genreId: string,
  key: KeyDef,
  rng: () => number,
): ChartSection {
  const romans = numeralsFor(genreId, key.mode, slot.role, rng);
  const widths = spread(slot.bars, romans.length);
  const chords = romans.map((roman, i) => {
    const spelled = spellRoman(roman, key);
    const name = slot.modulate ? transposeName(spelled.name, slot.modulate, key.flats) : spelled.name;
    return { roman, name, bars: Math.max(1, widths[i] ?? 1), pcs: pcsFromName(name) };
  });
  let lift: string | undefined;
  if (slot.modulate) {
    const before = romans.map((roman) => spellRoman(roman, key).name);
    lift = `Up a whole step. Was ${before.map((n) => pretty(n)).join("  ")}.`;
  }
  return {
    name: slot.name,
    bars: slot.bars,
    times: slot.times,
    chords,
    playing: slot.playing,
    bass: slot.bass,
    guitarOut: Boolean(slot.guitarOut),
    lift,
  };
}

export function generate(input: GenInput): Song {
  const rng = mulberry32(input.seed);
  const emotion = emotionById(input.emotionId);
  const genre = genreById(input.genreId);
  const key = keyById(input.keyId);
  const scale = scaleById(input.scaleId);
  const variant = genre.variants[Math.floor(rng() * genre.variants.length) % genre.variants.length];
  const sections = variant.slots.map((slot) => buildSection(slot, genre.id, key, rng));
  const totalBars = sections.reduce((sum, section) => sum + section.bars * section.times, 0);
  const seconds = Math.round((totalBars * 4 * 60) / variant.bpm);
  const solo = soloIdeas(key, scale);
  return {
    emotionId: emotion.id,
    genreId: genre.id,
    keyId: key.id,
    scaleId: scale.id,
    variantName: variant.name,
    bpm: variant.bpm,
    about: variant.about,
    seconds,
    sections,
    advice: emotion.advice,
    keyMood: key.mood,
    notes: scaleNotes(key, scale),
    ideas: solo.ideas,
    dominant: solo.dominant,
    scaleName: scale.name,
    keyName: key.name,
    genreLabel: genre.label,
    emotionLabel: emotion.label,
  };
}

export function formatClock(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function usualLead(genreId: string): ScaleDef {
  return scaleById(genreById(genreId).lead);
}

export type { DegreeNote, KeyDef, ScaleDef, SoloIdea };
