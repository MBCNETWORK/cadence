export type Mode = "major" | "minor";
export type Quality = "maj" | "min" | "dim" | "7" | "m7";

export const SHARP = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"] as const;
export const FLAT = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"] as const;

const ROMAN: Record<string, number> = {
  I: 0,
  II: 2,
  III: 4,
  IV: 5,
  V: 7,
  VI: 9,
  VII: 11,
};

export type KeyDef = {
  id: string;
  name: string;
  short: string;
  mode: Mode;
  pc: number;
  flats: boolean;
  relative: string;
  mood: string;
};

export const KEYS: KeyDef[] = [
  { id: "C", name: "C major", short: "C", mode: "major", pc: 0, flats: false, relative: "Am", mood: "Innocence, plain speech, daylight." },
  { id: "G", name: "G major", short: "G", mode: "major", pc: 7, flats: false, relative: "Em", mood: "Calm, pastoral, easy cheer." },
  { id: "D", name: "D major", short: "D", mode: "major", pc: 2, flats: false, relative: "Bm", mood: "Triumph, brilliance, a win." },
  { id: "A", name: "A major", short: "A", mode: "major", pc: 9, flats: false, relative: "F#m", mood: "Bright confidence. A declaration." },
  { id: "E", name: "E major", short: "E", mode: "major", pc: 4, flats: false, relative: "C#m", mood: "Splendor. Full, open joy." },
  { id: "B", name: "B major", short: "B", mode: "major", pc: 11, flats: false, relative: "G#m", mood: "Hard brilliance. Wild strength." },
  { id: "F#", name: "F# major", short: "F#", mode: "major", pc: 6, flats: false, relative: "D#m", mood: "A triumph that cost something." },
  { id: "Db", name: "Db major", short: "Db", mode: "major", pc: 1, flats: true, relative: "Bbm", mood: "Grief spoken softly. Unusual warmth." },
  { id: "Ab", name: "Ab major", short: "Ab", mode: "major", pc: 8, flats: true, relative: "Fm", mood: "Grave tenderness. Dusk." },
  { id: "Eb", name: "Eb major", short: "Eb", mode: "major", pc: 3, flats: true, relative: "Cm", mood: "Devotion. Heroic, close love." },
  { id: "Bb", name: "Bb major", short: "Bb", mode: "major", pc: 10, flats: true, relative: "Gm", mood: "Hopeful love. A clear conscience." },
  { id: "F", name: "F major", short: "F", mode: "major", pc: 5, flats: true, relative: "Dm", mood: "Pastoral calm. Complaisance." },
  { id: "Am", name: "A minor", short: "Am", mode: "minor", pc: 9, flats: false, relative: "C", mood: "Tender complaint. Plaintive." },
  { id: "Em", name: "E minor", short: "Em", mode: "minor", pc: 4, flats: false, relative: "G", mood: "Restless grief. A naive lament." },
  { id: "Bm", name: "B minor", short: "Bm", mode: "minor", pc: 11, flats: false, relative: "D", mood: "Patient suffering." },
  { id: "F#m", name: "F# minor", short: "F#m", mode: "minor", pc: 6, flats: false, relative: "A", mood: "Resentment and gloom." },
  { id: "C#m", name: "C# minor", short: "C#m", mode: "minor", pc: 1, flats: false, relative: "E", mood: "Disappointed love. A sigh." },
  { id: "G#m", name: "G# minor", short: "G#m", mode: "minor", pc: 8, flats: false, relative: "B", mood: "Distress. A struggle." },
  { id: "D#m", name: "D# minor", short: "D#m", mode: "minor", pc: 3, flats: false, relative: "F#", mood: "Deep distress. Dread." },
  { id: "Bbm", name: "Bb minor", short: "Bbm", mode: "minor", pc: 10, flats: true, relative: "Db", mood: "Mockery and gloom." },
  { id: "Fm", name: "F minor", short: "Fm", mode: "minor", pc: 5, flats: true, relative: "Ab", mood: "Funeral weight. Deep sadness." },
  { id: "Cm", name: "C minor", short: "Cm", mode: "minor", pc: 0, flats: true, relative: "Eb", mood: "Pathos. Unhappy love, said out loud." },
  { id: "Gm", name: "G minor", short: "Gm", mode: "minor", pc: 7, flats: true, relative: "Bb", mood: "Unease. Quiet resentment." },
  { id: "Dm", name: "D minor", short: "Dm", mode: "minor", pc: 2, flats: true, relative: "F", mood: "Serious melancholy. Devout." },
];

export const CIRCLE: { major: string; minor: string }[] = [
  { major: "C", minor: "Am" },
  { major: "G", minor: "Em" },
  { major: "D", minor: "Bm" },
  { major: "A", minor: "F#m" },
  { major: "E", minor: "C#m" },
  { major: "B", minor: "G#m" },
  { major: "F#", minor: "D#m" },
  { major: "Db", minor: "Bbm" },
  { major: "Ab", minor: "Fm" },
  { major: "Eb", minor: "Cm" },
  { major: "Bb", minor: "Gm" },
  { major: "F", minor: "Dm" },
];

export function keyById(id: string): KeyDef {
  const found = KEYS.find((k) => k.id === id);
  if (!found) throw new Error(`Unknown key ${id}`);
  return found;
}

export function spell(pc: number, flats: boolean): string {
  const i = ((pc % 12) + 12) % 12;
  return (flats ? FLAT : SHARP)[i];
}

export function pretty(value: string): string {
  return value.replaceAll("#", "♯").replaceAll("b", "♭");
}

export function parseRoman(raw: string): { offset: number; quality: Quality } {
  let s = raw.trim();
  let acc = 0;
  if (s.startsWith("b")) {
    acc = -1;
    s = s.slice(1);
  } else if (s.startsWith("#")) {
    acc = 1;
    s = s.slice(1);
  }
  let seventh = false;
  if (s.endsWith("7")) {
    seventh = true;
    s = s.slice(0, -1);
  }
  let dim = false;
  if (s.endsWith("°")) {
    dim = true;
    s = s.slice(0, -1);
  }
  const minor = s === s.toLowerCase();
  const base = ROMAN[s.toUpperCase()];
  if (base === undefined) throw new Error(`Bad numeral ${raw}`);
  const offset = (base + acc + 12) % 12;
  let quality: Quality = "maj";
  if (dim) quality = "dim";
  else if (seventh && minor) quality = "m7";
  else if (seventh) quality = "7";
  else if (minor) quality = "min";
  return { offset, quality };
}

export function pcsFor(pc: number, quality: Quality): number[] {
  const steps =
    quality === "min" || quality === "m7"
      ? [0, 3, 7]
      : quality === "dim"
        ? [0, 3, 6]
        : [0, 4, 7];
  const extra = quality === "7" || quality === "m7" ? [10] : [];
  return [...steps, ...extra].map((n) => (pc + n) % 12);
}

export function symbol(pc: number, quality: Quality, flats: boolean): string {
  const name = spell(pc, flats);
  if (quality === "min") return `${name}m`;
  if (quality === "dim") return `${name}°`;
  if (quality === "7") return `${name}7`;
  if (quality === "m7") return `${name}m7`;
  return name;
}

export type Spelled = { roman: string; name: string; pcs: number[] };

export function spellRoman(token: string, key: KeyDef): Spelled {
  const { offset, quality } = parseRoman(token);
  const pc = (key.pc + offset) % 12;
  return { roman: token, name: symbol(pc, quality, key.flats), pcs: pcsFor(pc, quality) };
}

export function parseSymbol(name: string): { pc: number; suffix: string } {
  const match = /^([A-G])([b#]?)(.*)$/.exec(name);
  if (!match) return { pc: 0, suffix: "" };
  const base: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const acc = match[2] === "#" ? 1 : match[2] === "b" ? -1 : 0;
  return { pc: (base[match[1]] + acc + 12) % 12, suffix: match[3] };
}

export function transposeName(name: string, semis: number, flats: boolean): string {
  const { pc, suffix } = parseSymbol(name);
  return spell((pc + semis) % 12, flats) + suffix;
}

export type ScaleDef = {
  id: string;
  name: string;
  short: string;
  intervals: number[];
};

export const SCALES: ScaleDef[] = [
  { id: "major", name: "Major", short: "Major", intervals: [0, 2, 4, 5, 7, 9, 11] },
  { id: "minor", name: "Natural minor", short: "Minor", intervals: [0, 2, 3, 5, 7, 8, 10] },
  { id: "maj-pent", name: "Major pentatonic", short: "Maj pent", intervals: [0, 2, 4, 7, 9] },
  { id: "min-pent", name: "Minor pentatonic", short: "Min pent", intervals: [0, 3, 5, 7, 10] },
  { id: "blues", name: "Blues", short: "Blues", intervals: [0, 3, 5, 6, 7, 10] },
  { id: "dorian", name: "Dorian", short: "Dorian", intervals: [0, 2, 3, 5, 7, 9, 10] },
  { id: "mixolydian", name: "Mixolydian", short: "Mixolydian", intervals: [0, 2, 4, 5, 7, 9, 10] },
  { id: "harmonic", name: "Harmonic minor", short: "Harm. minor", intervals: [0, 2, 3, 5, 7, 8, 11] },
];

export function scaleById(id: string): ScaleDef {
  const found = SCALES.find((s) => s.id === id);
  if (!found) throw new Error(`Unknown scale ${id}`);
  return found;
}

const DEGREE: Record<number, { degree: string; name: string }> = {
  0: { degree: "1", name: "Tonic" },
  2: { degree: "2", name: "Supertonic" },
  3: { degree: "♭3", name: "Mediant" },
  4: { degree: "3", name: "Mediant" },
  5: { degree: "4", name: "Subdominant" },
  6: { degree: "♭5", name: "Tritone" },
  7: { degree: "5", name: "Dominant" },
  8: { degree: "♭6", name: "Submediant" },
  9: { degree: "6", name: "Submediant" },
  10: { degree: "♭7", name: "Subtonic" },
  11: { degree: "7", name: "Leading tone" },
};

const FEEL: Record<string, string> = {
  "1": "Home. Rest, safety, the line ends here.",
  "2": "A step forward. Mild anticipation.",
  "♭3": "The minor color itself. Honest and close.",
  "3": "Warmth without urgency. Sweet, bright.",
  "4": "Lift. You left home on purpose.",
  "♭5": "The blue note. Ache, dirt, a bent cry.",
  "5": "Power and tension. It wants the tonic.",
  "♭6": "The cry. Cinematic longing.",
  "6": "Tenderness and nostalgia. In major, this is the relative minor.",
  "♭7": "Earthy. Less pull home. Rock, folk, and modal.",
  "7": "Unresolved ache. Leans hard back to 1.",
};

const SCALE_FEEL: Record<string, Record<string, string>> = {
  dorian: {
    "6": "The hopeful note inside a minor scale. Brightens without turning major.",
    "♭7": "Keeps it modal. Don’t raise it unless you want a cadence.",
  },
  mixolydian: {
    "♭7": "The rock sag. Dominant color that doesn’t have to resolve.",
  },
  harmonic: {
    "7": "The raised 7th. Drama, a classical pull, a little exotic.",
    "♭6": "The wide leap into the leading tone. That’s the harmonic-minor sound.",
  },
  blues: {
    "♭3": "Bend this one. It’s the vocal note.",
    "♭5": "Pass through it. Don’t sit unless you mean to sting.",
  },
  "maj-pent": {
    "1": "Country and rock comfort. Hard to clash.",
    "6": "The sweet note. End a phrase here for nostalgia.",
  },
  "min-pent": {
    "1": "The box every guitarist knows. Safe over minor and over blues.",
    "♭7": "The rock ending. Bend up toward the root.",
  },
};

export type DegreeNote = {
  note: string;
  degree: string;
  name: string;
  feel: string;
};

export function scaleNotes(key: KeyDef, scale: ScaleDef): DegreeNote[] {
  return scale.intervals.map((interval) => {
    const meta = DEGREE[interval];
    const feel = SCALE_FEEL[scale.id]?.[meta.degree] ?? FEEL[meta.degree];
    return {
      note: spell((key.pc + interval) % 12, key.flats),
      degree: meta.degree,
      name: meta.name,
      feel,
    };
  });
}

export function diatonic(key: KeyDef): Spelled[] {
  const romans = key.mode === "major"
    ? ["I", "ii", "iii", "IV", "V", "vi", "vii°"]
    : ["i", "ii°", "III", "iv", "v", "VI", "VII"];
  return romans.map((roman) => spellRoman(roman, key));
}

export type SoloIdea = {
  heading: string;
  where: string;
  scale: string;
  why: string;
};

export function soloIdeas(key: KeyDef, scale: ScaleDef): { ideas: SoloIdea[]; dominant: string } {
  const relative = keyById(key.relative);
  const parallel = KEYS.find((k) => k.pc === key.pc && k.mode !== key.mode) ?? key;
  const dom = spell((key.pc + 7) % 12, key.flats);
  const dominant = key.mode === "major" ? `${dom} major` : `${dom} minor`;
  return {
    dominant,
    ideas: [
      {
        heading: "Home",
        where: key.name,
        scale: scale.name,
        why: "Start and end phrases on the tonic. This is the safe solo.",
      },
      {
        heading: "Relative",
        where: relative.name,
        scale: relative.mode === "major" ? "Major" : "Natural minor",
        why: "Same notes as home. Begin on the relative tonic and the color flips.",
      },
      {
        heading: "Parallel",
        where: parallel.name,
        scale: parallel.mode === "major" ? "Major" : "Natural minor",
        why: "Same root, opposite mode. The fastest emotional turn in the song.",
      },
    ],
  };
}

export function pcsFromName(name: string): number[] {
  const { pc, suffix } = parseSymbol(name);
  if (suffix.startsWith("m7")) return pcsFor(pc, "m7");
  if (suffix.startsWith("°") || suffix.startsWith("dim")) return pcsFor(pc, "dim");
  if (suffix.startsWith("m")) return pcsFor(pc, "min");
  if (suffix.startsWith("7")) return pcsFor(pc, "7");
  return pcsFor(pc, "maj");
}

export function midiToFreq(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12);
}

export function voiceChord(pcs: number[]): number[] {
  if (pcs.length === 0) return [];
  const root = pcs[0];
  const rootMidi = 48 + root;
  const midis = pcs.map((pc) => {
    let midi = 48 + pc;
    if (midi < rootMidi) midi += 12;
    return midi;
  });
  return [...new Set(midis)].sort((a, b) => a - b);
}
