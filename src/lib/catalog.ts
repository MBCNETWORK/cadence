import type { Mode } from "@/lib/theory";

export type Emotion = {
  id: string;
  label: string;
  phrase: string;
  mode: Mode;
  key: string;
  advice: string;
  lean: string[];
};

export const EMOTIONS: Emotion[] = [
  { id: "joy", label: "Joy", phrase: "joy", mode: "major", key: "D", advice: "Sit on 1 and 3. Let 5 answer, then come home.", lean: ["1", "3", "5"] },
  { id: "hope", label: "Hope", phrase: "hope", mode: "major", key: "Bb", advice: "Start on 4, away from home, and resolve to 1.", lean: ["4", "1"] },
  { id: "innocence", label: "Innocence", phrase: "innocence", mode: "major", key: "C", advice: "Mostly 1 and 4. Plain chords. Don’t decorate.", lean: ["1", "4"] },
  { id: "triumph", label: "Triumph", phrase: "triumph", mode: "major", key: "D", advice: "1 and 5. Put the title on the tonic.", lean: ["1", "5"] },
  { id: "confidence", label: "Confidence", phrase: "confidence", mode: "major", key: "A", advice: "Lead with 1. Use 5 to push, not to wander.", lean: ["1", "5"] },
  { id: "nostalgia", label: "Nostalgia", phrase: "nostalgia", mode: "major", key: "G", advice: "Major key, but lean on 6 and then 4. That’s the ache.", lean: ["6", "4"] },
  { id: "tenderness", label: "Tenderness", phrase: "tenderness", mode: "minor", key: "Am", advice: "Small dynamics. Live on 1 and ♭3.", lean: ["1", "♭3"] },
  { id: "grief", label: "Grief", phrase: "grief", mode: "minor", key: "Dm", advice: "Don’t rush 1. ♭6 and ♭3 carry the weight.", lean: ["1", "♭6", "♭3"] },
  { id: "longing", label: "Longing", phrase: "longing", mode: "minor", key: "Em", advice: "Reach with 4 and ♭6. Delay the resolution.", lean: ["4", "♭6"] },
  { id: "anger", label: "Anger", phrase: "anger", mode: "minor", key: "Bm", advice: "Short phrases. 1 and ♭7. Hit and leave.", lean: ["1", "♭7"] },
  { id: "melancholy", label: "Melancholy", phrase: "melancholy", mode: "minor", key: "Dm", advice: "Slow. 1, 4, and ♭6. Stay on a chord longer than you want.", lean: ["1", "4", "♭6"] },
  { id: "rebellion", label: "Rebellion", phrase: "rebellion", mode: "minor", key: "Em", advice: "♭7 against 1. Push, then land.", lean: ["♭7", "1"] },
];

export function emotionById(id: string): Emotion {
  const found = EMOTIONS.find((e) => e.id === id);
  if (!found) throw new Error(`Unknown emotion ${id}`);
  return found;
}

export type Slot = {
  name: string;
  bars: number;
  times: number;
  role: string;
  playing: string;
  bass?: string;
  guitarOut?: boolean;
  modulate?: number;
};

export type Variant = {
  id: string;
  name: string;
  bpm: number;
  about: string;
  slots: Slot[];
};

export type Genre = {
  id: string;
  label: string;
  phrase: string;
  blurb: string;
  lead: string;
  variants: Variant[];
};

const rock: Genre = {
  id: "rock",
  label: "Rock",
  phrase: "rock",
  blurb: "Verse, chorus, and a middle eight. A short melodic solo.",
  lead: "major",
  variants: [
    {
      id: "middle",
      name: "Middle eight",
      bpm: 126,
      about: "Two verses, two choruses, then a middle eight that changes color. The solo is a melody in the vocal range, not a run. Hold the last chorus.",
      slots: [
        { name: "Intro", bars: 4, times: 1, role: "pedal", playing: "The hook, or just the I chord. Four bars and bring the vocal in." },
        { name: "Verse", bars: 8, times: 1, role: "verse", playing: "Whole chords, straight eighths. Leave room for the vocal." },
        { name: "Chorus", bars: 8, times: 1, role: "chorus", playing: "Same strum, taller. The title sits on the tonic." },
        { name: "Verse", bars: 8, times: 1, role: "verse", playing: "Second verse. Same changes. A small guitar answer in the gaps only." },
        { name: "Chorus", bars: 8, times: 1, role: "chorus", playing: "Chorus again, a little louder." },
        { name: "Middle eight", bars: 8, times: 1, role: "bridge", playing: "New chords. This is the turn. Sing more than you play.", bass: "Bass can answer the vocal: chord tone on beat 1, then step into the next chord. Stay in the major scale. Guitar keeps strumming." },
        { name: "Solo", bars: 8, times: 1, role: "solo", playing: "Melodic, vocal range. Land on chord tones. No speed." },
        { name: "Chorus", bars: 8, times: 2, role: "chorus", playing: "Twice. The last time, hold the final I and let it ring." },
      ],
    },
    {
      id: "aaba",
      name: "Two verses, then the bridge",
      bpm: 118,
      about: "The older shape: verse, verse, a bridge with new chords, then the verse again and a refrain. The guitar stays rhythmic until the bridge opens up.",
      slots: [
        { name: "Intro", bars: 4, times: 1, role: "pedal", playing: "A pickup on the I. Don’t give the chorus away yet." },
        { name: "Verse", bars: 8, times: 2, role: "verse", playing: "Two verses back to back. Keep the strum identical so the lyric does the work." },
        { name: "Bridge", bars: 8, times: 1, role: "bridge", playing: "The middle eight. New progression, then fall back into the verse." },
        { name: "Verse", bars: 8, times: 1, role: "verse", playing: "The return. Same melody, last piece of the story." },
        { name: "Refrain", bars: 8, times: 2, role: "chorus", playing: "The title, twice. End on I." },
      ],
    },
  ],
};

const grunge: Genre = {
  id: "grunge",
  label: "Grunge",
  phrase: "grunge",
  blurb: "Quiet verse, loud chorus, twice. The bass takes the bridge.",
  lead: "min-pent",
  variants: [
    {
      id: "quiet-loud",
      name: "Quiet then loud",
      bpm: 124,
      about: "Clean, almost spoken verses. The chorus is the same band with the gain up, played twice. The bridge hands the riff to the bass, then the last chorus stops cold.",
      slots: [
        { name: "Intro", bars: 4, times: 1, role: "riff", playing: "Clean. This figure comes back huge. Don’t distort it yet." },
        { name: "Verse", bars: 8, times: 2, role: "verse", playing: "Quiet. Single notes or two-note shapes. Almost spoken. Leave air at the end of lines." },
        { name: "Chorus", bars: 8, times: 2, role: "chorus", playing: "Distortion on. Power chords. Shout it. Play the chorus twice." },
        { name: "Verse", bars: 8, times: 1, role: "verse", playing: "Back to clean, same volume as the first verse. The drop is the point." },
        { name: "Chorus", bars: 8, times: 2, role: "chorus", playing: "Loud again, twice." },
        {
          name: "Bridge",
          bars: 8,
          times: 1,
          role: "bridge",
          guitarOut: true,
          playing: "Rhythm guitar drops out. Feedback is allowed on the last bar only.",
          bass: "No guitar part here. Write the bass in minor pentatonic: roots in quarter notes, locked to the kick. Root, ♭3, 4, 5, ♭7. The riff can be the chord roots in the low octave.",
        },
        { name: "Chorus", bars: 8, times: 2, role: "chorus", playing: "Loud to the end. Stop on the last chord. No fade." },
      ],
    },
    {
      id: "riff",
      name: "The riff is the song",
      bpm: 112,
      about: "One riff does the verse. The chorus widens slightly. The breakdown is bass and drums, with the guitar as noise, then the riff returns and chokes.",
      slots: [
        { name: "Riff", bars: 8, times: 1, role: "riff", playing: "This riff is the verse. Learn it clean, then decide if the chorus distorts." },
        { name: "Verse", bars: 8, times: 1, role: "riff", playing: "Vocal over the riff. Don’t add extra chords." },
        { name: "Chorus", bars: 8, times: 1, role: "chorus", playing: "Wider, still only these chords. Open the strings." },
        { name: "Verse", bars: 8, times: 1, role: "riff", playing: "Riff again. Keep it mean and simple." },
        { name: "Chorus", bars: 8, times: 1, role: "chorus", playing: "Same chorus. Push the vocal, not the guitar part count." },
        {
          name: "Breakdown",
          bars: 8,
          times: 1,
          role: "bridge",
          guitarOut: true,
          playing: "Guitar is feedback only, no pitched part.",
          bass: "Bass holds the song. Two notes: root and ♭7, or a short ostinato in natural minor. Long tones. Guitar scrapes back in on the last bar.",
        },
        { name: "Riff", bars: 8, times: 1, role: "riff", playing: "The riff returns. Choke the last hit." },
      ],
    },
  ],
};

const rockroll: Genre = {
  id: "rockroll",
  label: "Rock and Roll",
  phrase: "rock and roll",
  blurb: "A riff, a shout, two pentatonic solos, a cold ending.",
  lead: "min-pent",
  variants: [
    {
      id: "two-solos",
      name: "Two solos",
      bpm: 168,
      about: "Short and straight. Intro riff, verse, shouted chorus, a pentatonic solo with double-stops, then a second solo and a crash ending. Eighth notes, no swing.",
      slots: [
        { name: "Intro", bars: 4, times: 1, role: "riff", playing: "A single-note hook, a little rude. Four bars and go." },
        { name: "Verse", bars: 8, times: 1, role: "verse", playing: "Power chords, straight eighths." },
        { name: "Chorus", bars: 8, times: 1, role: "chorus", playing: "Shout the title. Keep it short." },
        { name: "Verse", bars: 8, times: 1, role: "verse", playing: "Same pattern. A double-stop lick in the last bar is enough fill." },
        { name: "Chorus", bars: 8, times: 1, role: "chorus", playing: "Title again." },
        { name: "Solo", bars: 8, times: 1, role: "solo", playing: "Minor pentatonic, plus the major pentatonic 6 if you want it sweeter. Unison bends and double-stops." },
        { name: "Verse", bars: 8, times: 1, role: "verse", playing: "Back to the vocal. Don’t solo through it." },
        { name: "Chorus", bars: 8, times: 1, role: "chorus", playing: "Last shout before the second solo." },
        { name: "Solo", bars: 8, times: 1, role: "solo", playing: "Second solo, same changes, a little higher. Then get out." },
        { name: "Ending", bars: 4, times: 1, role: "riff", playing: "The intro riff once. End on a crash. No fade." },
      ],
    },
    {
      id: "two-chord",
      name: "Two-chord verse",
      bpm: 160,
      about: "The verse lives on two chords. The chorus opens up. A middle section lifts, one solo over it, then the chorus and a choke.",
      slots: [
        { name: "Riff", bars: 4, times: 1, role: "riff", playing: "Two-chord riff. Downstrokes." },
        { name: "Verse", bars: 8, times: 1, role: "riff", playing: "Stay on the riff. The vocal is the melody." },
        { name: "Chorus", bars: 8, times: 1, role: "chorus", playing: "Open chords now, still straight eighths." },
        { name: "Verse", bars: 8, times: 1, role: "riff", playing: "Riff verse again." },
        { name: "Middle", bars: 8, times: 1, role: "bridge", playing: "Three chords that lift. This is the solo section too if you want it short." },
        { name: "Solo", bars: 8, times: 1, role: "bridge", playing: "Solo over the middle changes. Pentatonic, doubles, then back." },
        { name: "Chorus", bars: 8, times: 2, role: "chorus", playing: "Twice, then choke the last chord." },
      ],
    },
  ],
};

const blues: Genre = {
  id: "blues",
  label: "Blues",
  phrase: "blues",
  blurb: "A full set piece. Twelve bars, a stop-time, a stinger.",
  lead: "blues",
  variants: [
    {
      id: "feature",
      name: "Club feature",
      bpm: 96,
      about: "One feature from a blues set. A turnaround intro, vocal choruses, guitar answering like a second singer, a stop-time where the bass rests, a tag, and a stinger on the I.",
      slots: [
        { name: "Turnaround", bars: 4, times: 1, role: "turnaround", playing: "The last four of the twelve, as the intro. Eyes up. This is the count." },
        { name: "Verse", bars: 12, times: 2, role: "blues", playing: "Vocal chorus, twelve bars, twice. Leave the holes. Answer the voice in the gaps, blues scale, one phrase each." },
        { name: "Solo", bars: 12, times: 1, role: "blues", playing: "One chorus. Space. Bend and sit. Don’t fill every bar." },
        { name: "Verse", bars: 12, times: 1, role: "blues", playing: "Vocal again. Guitar goes back to answers, not lead." },
        { name: "Solo", bars: 12, times: 2, role: "blues", playing: "Two choruses. Build the second. Still leave air." },
        {
          name: "Stop-time",
          bars: 12,
          times: 1,
          role: "blues",
          playing: "You fill the holes with the blues scale, then everyone hits beat 1 together.",
          bass: "Bass rests. No walking line. Guitar owns the gaps. If the bass plays at all, it’s the downbeat root and then silence.",
        },
        { name: "Tag", bars: 4, times: 1, role: "tag", playing: "The turnaround again. Look for the ending cue." },
        { name: "Stinger", bars: 1, times: 1, role: "pedal", playing: "One hit on the I. Let it ring. The feature is over." },
      ],
    },
    {
      id: "slow",
      name: "Slow blues",
      bpm: 72,
      about: "The slow one in the set. Play the form once alone, then long vocal choruses and a feature solo. Count in 4, feel it in 12/8. No stop-time. Let the last I die.",
      slots: [
        { name: "Head", bars: 12, times: 1, role: "blues", playing: "Instrumental chorus to set the tempo. Taste, not licks." },
        { name: "Verse", bars: 12, times: 2, role: "blues", playing: "Slow vocal. Answer, don’t compete." },
        { name: "Solo", bars: 12, times: 2, role: "blues", playing: "The feature. Fewer notes than you think. Blues scale, long bends." },
        { name: "Verse", bars: 12, times: 1, role: "blues", playing: "Last vocal chorus." },
        { name: "Solo", bars: 12, times: 1, role: "blues", playing: "A short goodbye solo. End phrases on the tonic." },
        { name: "Tag", bars: 4, times: 1, role: "tag", playing: "Turnaround, then hold." },
        { name: "Ending", bars: 2, times: 1, role: "pedal", playing: "Hold the I until it dies. No stinger." },
      ],
    },
  ],
};

const folkrock: Genre = {
  id: "folkrock",
  label: "Folk Rock",
  phrase: "folk rock",
  blurb: "Long verses, a refrain, a melody for the break.",
  lead: "major",
  variants: [
    {
      id: "long",
      name: "Long verse",
      bpm: 102,
      about: "Narrative verses over a cycle, a short refrain, and a break that is a tune, not a solo. A second guitar can keep strumming if the lead guitar takes the melody.",
      slots: [
        { name: "Intro", bars: 4, times: 1, role: "chorus", playing: "Play the refrain once, lightly, so the melody is already in the room." },
        { name: "Verse", bars: 16, times: 1, role: "verse", playing: "Long verse. Let the progression cycle. The story matters more than the strum pattern." },
        { name: "Refrain", bars: 8, times: 1, role: "chorus", playing: "One idea, singable. Don’t add a new riff." },
        { name: "Verse", bars: 16, times: 1, role: "verse", playing: "Second chapter. Same chords, new lines." },
        { name: "Refrain", bars: 8, times: 1, role: "chorus", playing: "Refrain again." },
        {
          name: "Break",
          bars: 8,
          times: 1,
          role: "solo",
          playing: "Play the vocal melody in single notes, major scale, chord tones on the strong beats. Not a rock solo.",
          bass: "If a harmonica takes this break, the guitar does not solo. Keep strumming the changes. Bass, if any, stays on roots.",
        },
        { name: "Verse", bars: 16, times: 1, role: "verse", playing: "The turn in the story." },
        { name: "Refrain", bars: 8, times: 2, role: "chorus", playing: "Twice. Ring the last I." },
      ],
    },
    {
      id: "strophic",
      name: "No separate chorus",
      bpm: 108,
      about: "Three chords, cycling. There is no separate chorus: the last line of each verse is the hook. The break plays the tune, then two more verses and a thinned-out ending.",
      slots: [
        { name: "Intro", bars: 4, times: 1, role: "riff", playing: "The cycle, once, fingerpicked or lightly strummed." },
        { name: "Verse", bars: 8, times: 3, role: "verse", playing: "Three verses. Same chords every time. The last line is the hook, so sing it clearer than the rest." },
        { name: "Break", bars: 8, times: 1, role: "solo", playing: "The verse melody, single notes. Stay inside the scale. No bends for show." },
        { name: "Verse", bars: 8, times: 2, role: "verse", playing: "Two more verses. The last one can slow by a hair." },
        { name: "Outro", bars: 8, times: 1, role: "riff", playing: "Keep the cycle and thin it out until one guitar remains." },
      ],
    },
  ],
};

const psych: Genre = {
  id: "psych",
  label: "Psych Rock",
  phrase: "psych rock",
  blurb: "Slow. The guitar can enter late. The outro solo is the song.",
  lead: "dorian",
  variants: [
    {
      id: "burn",
      name: "Slow burn",
      bpm: 66,
      about: "Long tones. Guitar can sit out of the intro. Solos are a few notes, wide bends, and silence. The outro solo is the point, not a decoration.",
      slots: [
        {
          name: "Intro",
          bars: 8,
          times: 1,
          role: "pedal",
          guitarOut: true,
          playing: "No guitar yet. Pad, organ, or nothing but the bass.",
          bass: "One note per bar: the root. Write it in natural minor or dorian. No fills. The guitar enters on the verse.",
        },
        { name: "Verse", bars: 8, times: 2, role: "verse", playing: "Clean arpeggios. Let each chord ring into the next. Vocal in front." },
        { name: "Chorus", bars: 8, times: 1, role: "chorus", playing: "Wider voicings, still soft. Don’t strum hard." },
        { name: "Verse", bars: 8, times: 1, role: "verse", playing: "Arpeggios again. A single high note can answer the vocal." },
        { name: "Chorus", bars: 8, times: 1, role: "chorus", playing: "Open it a little more than the first chorus." },
        { name: "Solo", bars: 16, times: 1, role: "solo", playing: "Few notes. Bend into the chord tone. Leave a bar of silence between phrases. Dorian or minor pentatonic." },
        { name: "Chorus", bars: 8, times: 1, role: "chorus", playing: "The chorus once more, then get out of the way." },
        { name: "Outro solo", bars: 16, times: 1, role: "solo", playing: "This is the song. Same patience, longer bends, then fade on the tonic." },
      ],
    },
    {
      id: "drone",
      name: "Drone suite",
      bpm: 60,
      about: "A pedal opens and closes the song. The guitar is a guest in the intro and the outro. The solo in the middle is lyrical and slow.",
      slots: [
        {
          name: "Drone",
          bars: 8,
          times: 1,
          role: "pedal",
          guitarOut: true,
          playing: "Guitar stays out.",
          bass: "Pedal the tonic, then the fifth, held for bars at a time. Dorian. No rhythm part yet.",
        },
        { name: "Verse", bars: 16, times: 1, role: "verse", playing: "Slow arpeggio. One shape, moved. Let notes overlap." },
        { name: "Passage", bars: 8, times: 1, role: "bridge", playing: "A new color, still quiet, then back toward the verse." },
        { name: "Verse", bars: 8, times: 1, role: "verse", playing: "Shorter second verse." },
        { name: "Solo", bars: 16, times: 1, role: "solo", playing: "Lyrical. Dorian. Target chord tones. Space is part of the line." },
        {
          name: "Outro",
          bars: 8,
          times: 1,
          role: "pedal",
          guitarOut: true,
          playing: "Guitar fades before the bass does.",
          bass: "Return to the drone: root, then fifth. Natural minor or dorian. Let it end itself.",
        },
      ],
    },
  ],
};

const poppunk: Genre = {
  id: "poppunk",
  label: "Pop Punk",
  phrase: "pop punk",
  blurb: "Muted verse, open chorus, a half-time bridge.",
  lead: "major",
  variants: [
    {
      id: "halftime",
      name: "Half-time bridge",
      bpm: 176,
      about: "Palm-muted verse, chorus twice, a half-time bridge where the bass can lead, a four-bar solo you could hum, then the chorus again and a stop.",
      slots: [
        { name: "Intro", bars: 4, times: 1, role: "chorus", playing: "Chorus chords. A drum fill, then the verse mutes." },
        { name: "Verse", bars: 8, times: 1, role: "verse", playing: "Palm-muted eighths. Tight with the bass. Vocal in the front." },
        { name: "Chorus", bars: 8, times: 2, role: "chorus", playing: "Open it up. No mutes. Twice." },
        { name: "Verse", bars: 8, times: 1, role: "verse", playing: "Mute again. Same part. Don’t write a new riff." },
        { name: "Chorus", bars: 8, times: 2, role: "chorus", playing: "Open chorus, twice." },
        {
          name: "Bridge",
          bars: 8,
          times: 1,
          role: "bridge",
          playing: "Half time. Guitar can chug the root or drop.",
          bass: "Bass and kick carry this. Root and fifth, eighth notes, from the major scale, chord tones only. If the guitar drops, the bass line is the hook.",
        },
        { name: "Solo", bars: 4, times: 1, role: "solo", playing: "Four bars. Minor pentatonic over these changes is fine. One phrase, then the chorus." },
        { name: "Chorus", bars: 8, times: 2, role: "chorus", playing: "Last chorus twice. Hit the final chord and stop." },
      ],
    },
    {
      id: "nosolo",
      name: "No solo",
      bpm: 168,
      about: "Hook, verse, chorus, and a gang-vocal bridge. No guitar solo. End on a dead stop. Downstrokes the whole way.",
      slots: [
        { name: "Intro", bars: 4, times: 1, role: "riff", playing: "A two-bar idea played twice. Then the verse." },
        { name: "Verse", bars: 8, times: 1, role: "verse", playing: "Palm mutes. Eighths." },
        { name: "Chorus", bars: 8, times: 1, role: "chorus", playing: "Open chords. Sing the title." },
        { name: "Verse", bars: 8, times: 1, role: "verse", playing: "Second verse, same guitar part." },
        { name: "Chorus", bars: 8, times: 1, role: "chorus", playing: "Chorus again." },
        { name: "Whoa", bars: 4, times: 1, role: "bridge", playing: "Gang vocal on one or two chords. All downstrokes. No solo." },
        { name: "Chorus", bars: 8, times: 2, role: "chorus", playing: "Twice, then a dead stop. Don’t ring it." },
      ],
    },
  ],
};

const postrock: Genre = {
  id: "postrock",
  label: "Post-Rock",
  phrase: "post-rock",
  blurb: "A drone, a riff, then noise while the bass holds the root.",
  lead: "minor",
  variants: [
    {
      id: "noise",
      name: "Drone, riff, noise",
      bpm: 104,
      about: "Open with a pedal, state a two-chord riff, sing over it, then let the guitars leave the scale while the bass keeps the tonic. Come back to the riff and fade.",
      slots: [
        { name: "Drone", bars: 8, times: 1, role: "pedal", playing: "Open strings or a sus2. Not a functional progression. Let it hang." },
        { name: "Riff", bars: 4, times: 1, role: "riff", playing: "Two chords, driving. This motif comes back." },
        { name: "Verse", bars: 8, times: 1, role: "verse", playing: "Vocal over the riff or a close cousin. Don’t funk it up." },
        { name: "Refrain", bars: 8, times: 1, role: "chorus", playing: "A slightly wider version of the same idea." },
        { name: "Verse", bars: 8, times: 1, role: "verse", playing: "Second verse. Same attack." },
        { name: "Refrain", bars: 8, times: 1, role: "chorus", playing: "Refrain again." },
        {
          name: "Noise",
          bars: 8,
          times: 1,
          role: "bridge",
          guitarOut: true,
          playing: "Guitars leave the chord scale. Scrape ♭5 and ♭2, then feedback. No rhythm part.",
          bass: "Bass holds the song together. Pedal the root in octaves, or root to ♭7. Write it in natural minor, long notes. The guitars come back when the bass lands on the root.",
        },
        { name: "Riff", bars: 4, times: 1, role: "riff", playing: "The motif, clean enough to recognize." },
        { name: "Refrain", bars: 8, times: 1, role: "chorus", playing: "Last refrain." },
        { name: "Outro", bars: 8, times: 1, role: "pedal", playing: "Lock the drone and fade." },
      ],
    },
    {
      id: "lock",
      name: "Two-chord lock",
      bpm: 120,
      about: "Almost the whole song is two chords. The noise bridge is the only departure, and the bass never leaves the pedal.",
      slots: [
        { name: "Riff", bars: 8, times: 1, role: "riff", playing: "Two chords. Play them until they feel inevitable." },
        { name: "Verse", bars: 8, times: 2, role: "verse", playing: "Two verses on the lock. Vocal sits inside it." },
        { name: "Refrain", bars: 4, times: 1, role: "chorus", playing: "A short refrain, maybe just a repeated line." },
        {
          name: "Noise",
          bars: 8,
          times: 1,
          role: "bridge",
          guitarOut: true,
          playing: "Guitars detune and scrape. No chord grips.",
          bass: "Stay on the root. Octave pulses. Natural minor. You are the tempo.",
        },
        { name: "Riff", bars: 8, times: 1, role: "riff", playing: "Lock returns. End by dropping out together, or fade." },
      ],
    },
  ],
};

const eighties: Genre = {
  id: "eighties",
  label: "Eighties",
  phrase: "eighties rock",
  blurb: "A hook, a pre-chorus, a chorus you can sing. The last chorus may lift.",
  lead: "maj-pent",
  variants: [
    {
      id: "hook",
      name: "Tight hook",
      bpm: 118,
      about: "Intro is the chorus hook. Verse, a short pre-chorus, a big chorus. The solo is clean and short. Rhythm guitar keeps the backbeat even if a horn would have taken the solo.",
      slots: [
        { name: "Intro", bars: 4, times: 1, role: "chorus", playing: "Play the chorus hook with no vocal. This is the advertisement." },
        { name: "Verse", bars: 8, times: 1, role: "verse", playing: "Chunks on 2 and 4. Leave the melody to the voice." },
        {
          name: "Pre-chorus",
          bars: 4,
          times: 1,
          role: "pre",
          playing: "A short lift into the chorus.",
          bass: "Optional: first two bars, bass alone. Root on beat 1, fifth on beat 3, from the major scale. Guitar re-enters on bar 3.",
        },
        { name: "Chorus", bars: 8, times: 1, role: "chorus", playing: "The hook. Open chords. Everybody sings." },
        { name: "Verse", bars: 8, times: 1, role: "verse", playing: "Second verse, same guitar. A small answer lick is plenty." },
        { name: "Pre-chorus", bars: 4, times: 1, role: "pre", playing: "Same lift." },
        { name: "Chorus", bars: 8, times: 1, role: "chorus", playing: "Chorus again." },
        {
          name: "Solo",
          bars: 8,
          times: 1,
          role: "solo",
          playing: "Clean tone. Major pentatonic. Short phrases, then rest.",
          bass: "If a sax takes the solo, guitar stays on the backbeat chunks and does not double the lead. Bass locks root and fifth to the kick.",
        },
        { name: "Chorus", bars: 8, times: 2, role: "chorus", playing: "Twice, with a little ad-lib on the second. Hold the I." },
      ],
    },
    {
      id: "anthem",
      name: "Anthem",
      bpm: 122,
      about: "A riff, a bigger chorus, a melodic solo with a few double-stops, then the last chorus up a whole step.",
      slots: [
        { name: "Riff", bars: 4, times: 1, role: "riff", playing: "A four-bar riff the chorus can live on top of." },
        { name: "Verse", bars: 8, times: 1, role: "verse", playing: "Straighter than the riff. Let the vocal tell it." },
        { name: "Chorus", bars: 8, times: 2, role: "chorus", playing: "Anthem. Twice. Big open chords." },
        { name: "Verse", bars: 8, times: 1, role: "verse", playing: "Second verse, pull the volume back so the next chorus can grow." },
        { name: "Chorus", bars: 8, times: 1, role: "chorus", playing: "Once, then the solo." },
        { name: "Solo", bars: 8, times: 1, role: "solo", playing: "Minor pentatonic, a few double-stops, melodic. Not a shred." },
        { name: "Chorus", bars: 8, times: 1, role: "chorus", playing: "Back in the original key, once." },
        { name: "Final chorus", bars: 8, times: 2, role: "chorus", modulate: 2, playing: "Everything up a whole step. Same shape, new chords below. Twice, then hold the new I." },
      ],
    },
  ],
};

const punk: Genre = {
  id: "punk",
  label: "Punk",
  phrase: "punk",
  blurb: "Short, downstrokes, a crash ending. Sometimes the bass starts alone.",
  lead: "min-pent",
  variants: [
    {
      id: "crash",
      name: "Bass starts it",
      bpm: 152,
      about: "The bass states the riff alone, guitars crash in, then verse and a shouted chorus. The solo is short and ugly on purpose. Cold ending.",
      slots: [
        {
          name: "Intro",
          bars: 4,
          times: 1,
          role: "riff",
          playing: "Guitars enter on bar 3, doubling the bass riff.",
          bass: "Bars 1 and 2 are bass only. Write four notes from the minor pentatonic: 1, ♭3, 4, ♭7. Repeat them. No guitar yet.",
        },
        { name: "Verse", bars: 8, times: 1, role: "verse", playing: "All downstrokes. Straight. Don’t swing." },
        { name: "Chorus", bars: 8, times: 2, role: "chorus", playing: "Shouted. Short words. Twice." },
        { name: "Verse", bars: 8, times: 1, role: "verse", playing: "Second verse, same part. Faster is not better. Tighter is better." },
        { name: "Chorus", bars: 8, times: 2, role: "chorus", playing: "Chorus twice." },
        { name: "Solo", bars: 8, times: 1, role: "solo", playing: "Minor pentatonic, sloppy on purpose, or the riff up an octave. Eight bars, no more." },
        { name: "Chorus", bars: 8, times: 1, role: "chorus", playing: "One more shout." },
        { name: "End", bars: 4, times: 1, role: "riff", playing: "The riff once. Crash. Silence." },
      ],
    },
    {
      id: "fast",
      name: "Fast and catchy",
      bpm: 176,
      about: "Under two minutes. No solo. Verse and chorus, a two-bar gang vocal, the chorus twice, a dead stop. Downstrokes only.",
      slots: [
        { name: "Intro", bars: 4, times: 1, role: "riff", playing: "Four bars of the chorus riff. Count it loud." },
        { name: "Verse", bars: 8, times: 1, role: "verse", playing: "Downstrokes. Melody in the vocal, not the guitar." },
        { name: "Chorus", bars: 8, times: 1, role: "chorus", playing: "The hook. Everybody can yell it." },
        { name: "Verse", bars: 8, times: 1, role: "verse", playing: "Second verse. Don’t add a riff." },
        { name: "Chorus", bars: 8, times: 1, role: "chorus", playing: "Hook again." },
        { name: "Whoa", bars: 4, times: 1, role: "bridge", playing: "Gang vocal on the I, or a full stop for two beats and back in. No solo." },
        { name: "Chorus", bars: 8, times: 2, role: "chorus", playing: "Twice. Dead stop on the last downbeat." },
      ],
    },
  ],
};

const folk: Genre = {
  id: "folk",
  label: "Folk",
  phrase: "folk",
  blurb: "Many verses, one refrain, three chords. The break plays the tune.",
  lead: "major",
  variants: [
    {
      id: "ballad",
      name: "Ballad",
      bpm: 100,
      about: "Same chords every verse. A refrain that carries the title. The break is the vocal melody played in single notes. Slow the last line and sit on the I. Traditionally there is no bass.",
      slots: [
        { name: "Intro", bars: 8, times: 1, role: "chorus", playing: "Play the refrain melody once in single notes, then the chords. This is the tune people remember." },
        { name: "Verse", bars: 8, times: 1, role: "verse", playing: "Set the scene. Three chords. Thumb on 1 and 3." },
        { name: "Refrain", bars: 8, times: 1, role: "chorus", playing: "The title. Sing it like you mean it to be repeated by a room." },
        { name: "Verse", bars: 8, times: 1, role: "verse", playing: "The road, or the work. Same chords." },
        { name: "Refrain", bars: 8, times: 1, role: "chorus", playing: "Title again." },
        { name: "Verse", bars: 8, times: 1, role: "verse", playing: "The trouble starts." },
        { name: "Refrain", bars: 8, times: 1, role: "chorus", playing: "Title, so nobody gets lost." },
        { name: "Break", bars: 8, times: 1, role: "solo", playing: "The verse melody, single notes, major scale. Chord tones on the strong beats. Not a solo." },
        { name: "Verse", bars: 8, times: 1, role: "verse", playing: "The turn." },
        { name: "Refrain", bars: 8, times: 1, role: "chorus", playing: "Title." },
        { name: "Verse", bars: 8, times: 1, role: "verse", playing: "The lesson. Last verse." },
        {
          name: "Refrain",
          bars: 8,
          times: 2,
          role: "chorus",
          playing: "Twice. The second time, slow the last line. End on the I and let it ring.",
          bass: "No bass in the traditional arrangement. If you add one, roots only, beats 1 and 3, root and fifth from the major scale. Do not walk.",
        },
      ],
    },
    {
      id: "talking",
      name: "Talking blues",
      bpm: 108,
      about: "A three-chord vamp, spoken couplets, and a short sung punchline. No solo. Thumb on the root, fingers on the offbeat. Four verses and a dead stop.",
      slots: [
        {
          name: "Vamp",
          bars: 4,
          times: 1,
          role: "verse",
          playing: "Boom-chick. I, IV, and V only.",
          bass: "No bass. Guitar is the whole band. If a bass is in the room: roots on 1 and 3, nothing else.",
        },
        { name: "Verse", bars: 8, times: 1, role: "verse", playing: "Spoken, not sung. Two rhyming couplets over the vamp." },
        { name: "Tag", bars: 2, times: 1, role: "cadence", playing: "One sung punchline. It can be a little irregular. Then the vamp." },
        { name: "Vamp", bars: 2, times: 1, role: "pedal", playing: "Two bars. Don’t solo. Reset." },
        { name: "Verse", bars: 8, times: 1, role: "verse", playing: "Spoken again. New joke or new fact." },
        { name: "Tag", bars: 2, times: 1, role: "cadence", playing: "Sung tag." },
        { name: "Vamp", bars: 2, times: 1, role: "pedal", playing: "Two bars of guitar only." },
        { name: "Verse", bars: 8, times: 1, role: "verse", playing: "Third verse. The story turns." },
        { name: "Tag", bars: 2, times: 1, role: "cadence", playing: "Sung tag." },
        { name: "Vamp", bars: 2, times: 1, role: "pedal", playing: "Two bars." },
        { name: "Verse", bars: 8, times: 1, role: "verse", playing: "Last verse. The moral, or the joke that explains the moral." },
        { name: "Tag", bars: 2, times: 1, role: "cadence", playing: "Last sung line. Plant it." },
        { name: "End", bars: 2, times: 1, role: "pedal", playing: "Dead stop on the I." },
      ],
    },
  ],
};

export const GENRES: Genre[] = [rock, grunge, rockroll, blues, folkrock, folk, psych, poppunk, postrock, eighties, punk];

export function genreById(id: string): Genre {
  const found = GENRES.find((g) => g.id === id);
  if (!found) throw new Error(`Unknown genre ${id}`);
  return found;
}

type Pool = Record<string, string[][]>;

const POOLS: Record<string, Record<Mode, Pool>> = {
  rock: {
    major: {
      verse: [["I", "vi", "IV", "V"], ["I", "V", "vi", "IV"], ["I", "ii", "IV", "V"]],
      chorus: [["IV", "V", "I", "vi"], ["I", "V", "vi", "IV"], ["V", "vi", "IV", "I"]],
      bridge: [["ii", "V", "I", "vi"], ["vi", "ii", "V", "I"], ["IV", "iv", "I", "V"], ["iii", "vi", "ii", "V"]],
      riff: [["I", "IV", "V", "I"], ["I", "V", "vi", "IV"]],
      pre: [["IV", "V", "vi", "V"], ["ii", "V", "I", "V"]],
    },
    minor: {
      verse: [["i", "bVI", "bIII", "bVII"], ["i", "iv", "bVI", "V"]],
      chorus: [["bVI", "bVII", "i", "bIII"], ["i", "bVI", "bIII", "bVII"]],
      bridge: [["bVI", "iv", "i", "V"], ["iv", "V", "bVI", "i"]],
      riff: [["i", "bVII", "bVI", "bVII"]],
      pre: [["iv", "V", "bVI", "V"]],
    },
  },
  grunge: {
    major: {
      verse: [["I", "bVII", "IV", "I"], ["I", "bIII", "IV", "bIII"], ["I", "IV", "bVII", "IV"]],
      chorus: [["I", "bIII", "bVII", "IV"], ["IV", "bVII", "I", "bVII"]],
      bridge: [["I", "bIII"], ["IV", "bVI"]],
      riff: [["I", "bVII", "IV", "bIII"], ["I", "bVII"]],
      pre: [["IV", "bVII", "I", "bVII"]],
    },
    minor: {
      verse: [["i", "bVI", "bIII", "bVII"], ["i", "iv", "bVI", "bVII"], ["i", "bVII"]],
      chorus: [["i", "bVI", "bIII", "bVII"], ["bVI", "bVII", "i", "bIII"]],
      bridge: [["i", "bVI"], ["iv", "bVI"]],
      riff: [["i", "bVII", "bVI", "bVII"], ["i", "bVI", "bIII", "bVII"]],
      pre: [["iv", "bVI", "bVII", "i"]],
    },
  },
  rockroll: {
    major: {
      verse: [["I", "IV", "V", "I"], ["I", "IV", "I", "V"], ["I", "bVII", "IV", "I"]],
      chorus: [["IV", "V", "I", "V"], ["V", "IV", "I", "I"], ["I", "IV", "V", "I"]],
      bridge: [["bIII", "IV", "V", "I"], ["IV", "V", "I", "vi"]],
      riff: [["I", "IV", "V", "I"], ["I", "bVII", "IV", "I"]],
      pre: [["IV", "V", "I", "V"]],
    },
    minor: {
      verse: [["i", "iv", "v", "i"], ["i", "bVII", "iv", "i"]],
      chorus: [["iv", "v", "i", "i"], ["bVII", "iv", "i", "v"]],
      bridge: [["bIII", "iv", "v", "i"]],
      riff: [["i", "bVII", "iv", "i"]],
      pre: [["iv", "v", "i", "v"]],
    },
  },
  blues: { major: {}, minor: {} },
  folkrock: {
    major: {
      verse: [["I", "vi", "IV", "V"], ["I", "IV", "V", "I"], ["I", "bVII", "IV", "I"], ["vi", "V", "IV", "V"]],
      chorus: [["I", "V", "vi", "IV"], ["IV", "V", "I", "vi"], ["I", "IV", "V", "I"]],
      bridge: [["vi", "IV", "I", "V"], ["ii", "V", "I", "vi"]],
      riff: [["I", "bVII", "IV", "I"], ["vi", "V", "IV", "V"]],
      pre: [["IV", "V", "I", "vi"]],
    },
    minor: {
      verse: [["i", "bVII", "bVI", "bVII"], ["i", "bVI", "bIII", "bVII"]],
      chorus: [["bVI", "bVII", "i", "bVII"], ["i", "bVI", "bIII", "bVII"]],
      bridge: [["bVI", "iv", "i", "V"]],
      riff: [["i", "bVII", "bVI", "bVII"]],
      pre: [["iv", "bVII", "i", "bVII"]],
    },
  },
  folk: {
    major: {
      verse: [["I", "IV", "V", "I"], ["I", "IV", "I", "V"], ["I", "V", "IV", "I"]],
      chorus: [["I", "IV", "V", "I"], ["IV", "V", "I", "I"], ["I", "V", "I", "IV"]],
      bridge: [["IV", "I", "V", "I"]],
      riff: [["I", "IV", "V", "I"]],
      pre: [["IV", "V", "I", "I"]],
    },
    minor: {
      verse: [["i", "bVII", "bVI", "bVII"], ["i", "iv", "v", "i"], ["i", "bVI", "bVII", "i"]],
      chorus: [["bVI", "bVII", "i", "i"], ["i", "iv", "i", "v"]],
      bridge: [["iv", "bVI", "i", "v"]],
      riff: [["i", "bVII", "bVI", "i"]],
      pre: [["iv", "v", "i", "i"]],
    },
  },
  psych: {
    major: {
      verse: [["I", "IV", "I", "V"], ["I", "V", "vi", "IV"], ["I", "ii", "IV", "I"]],
      chorus: [["IV", "V", "I", "vi"], ["I", "V", "IV", "I"]],
      bridge: [["ii", "IV", "I", "V"], ["vi", "IV", "I", "V"]],
      riff: [["I", "V"], ["I", "IV"]],
      pre: [["IV", "V", "I", "V"]],
    },
    minor: {
      verse: [["i", "bVII", "bVI", "bVII"], ["i", "iv", "bVI", "v"], ["i", "bVI", "bIII", "bVII"]],
      chorus: [["bVI", "bVII", "i", "iv"], ["i", "bVII", "bVI", "bVII"]],
      bridge: [["iv", "bVI", "bVII", "i"], ["bVI", "iv", "i", "v"]],
      riff: [["i", "bVII"], ["i", "bVI"]],
      pre: [["iv", "bVI", "bVII", "i"]],
    },
  },
  poppunk: {
    major: {
      verse: [["I", "V", "vi", "IV"], ["vi", "IV", "I", "V"], ["I", "IV", "V", "IV"]],
      chorus: [["I", "V", "vi", "IV"], ["IV", "V", "I", "vi"], ["I", "V", "IV", "V"]],
      bridge: [["vi", "IV", "I", "V"], ["IV", "I", "V", "vi"]],
      riff: [["I", "V", "vi", "IV"], ["I", "IV", "V", "IV"]],
      pre: [["IV", "V", "vi", "V"]],
    },
    minor: {
      verse: [["i", "bVI", "bIII", "bVII"], ["i", "bVII", "bVI", "bVII"]],
      chorus: [["bVI", "bVII", "i", "bIII"], ["i", "bVI", "bIII", "bVII"]],
      bridge: [["bVI", "bVII", "i", "i"]],
      riff: [["i", "bVII", "bVI", "bVII"]],
      pre: [["iv", "bVII", "i", "bVII"]],
    },
  },
  postrock: {
    major: {
      verse: [["I", "bVII"], ["I", "IV"], ["I", "bVII", "IV", "bVII"]],
      chorus: [["I", "bVII", "IV", "I"], ["IV", "bVII", "I", "bVII"]],
      bridge: [["I", "bVII"], ["bVII", "IV"]],
      riff: [["I", "bVII"], ["I", "IV"]],
      pre: [["I", "bVII"]],
    },
    minor: {
      verse: [["i", "bVII"], ["i", "bVI"], ["i", "bVII", "bVI", "bVII"]],
      chorus: [["i", "bVI", "bVII", "i"], ["bVI", "bVII", "i", "bVII"]],
      bridge: [["i", "bVII"], ["i", "bVI"]],
      riff: [["i", "bVII"], ["i", "bVI"]],
      pre: [["i", "bVII"]],
    },
  },
  eighties: {
    major: {
      verse: [["I", "vi", "IV", "V"], ["I", "IV", "V", "IV"], ["I", "V", "vi", "IV"]],
      chorus: [["I", "V", "vi", "IV"], ["IV", "V", "I", "vi"], ["I", "IV", "V", "IV"]],
      bridge: [["vi", "IV", "I", "V"], ["ii", "V", "I", "IV"]],
      riff: [["I", "V", "IV", "V"], ["I", "IV", "V", "I"]],
      pre: [["IV", "V", "vi", "V"], ["ii", "V", "I", "V"]],
    },
    minor: {
      verse: [["i", "bVI", "bIII", "bVII"], ["i", "iv", "bVI", "V"]],
      chorus: [["bVI", "bVII", "i", "bIII"], ["i", "bVI", "iv", "V"]],
      bridge: [["iv", "bVI", "V", "i"]],
      riff: [["i", "bVII", "bVI", "V"]],
      pre: [["iv", "V", "bVI", "V"]],
    },
  },
  punk: {
    major: {
      verse: [["I", "IV", "V", "I"], ["I", "bVII", "IV", "I"], ["I", "IV", "I", "V"]],
      chorus: [["IV", "V", "I", "I"], ["I", "bVII", "IV", "V"], ["I", "IV", "V", "I"]],
      bridge: [["IV", "I"], ["bVII", "IV"]],
      riff: [["I", "IV", "V", "I"], ["I", "bVII", "IV", "I"]],
      pre: [["IV", "V", "I", "I"]],
    },
    minor: {
      verse: [["i", "bVII", "bVI", "bVII"], ["i", "iv", "bVI", "v"], ["i", "bVII", "iv", "i"]],
      chorus: [["bVII", "bVI", "i", "i"], ["i", "bVII", "bVI", "v"]],
      bridge: [["i", "bVII"], ["iv", "bVI"]],
      riff: [["i", "bVII", "bVI", "bVII"], ["i", "iv", "v", "i"]],
      pre: [["iv", "v", "i", "i"]],
    },
  },
};

export function numeralsFor(genreId: string, mode: Mode, role: string, rng: () => number): string[] {
  if (role === "pedal") return [mode === "major" ? "I" : "i"];
  if (role === "blues") {
    return mode === "major"
      ? ["I7", "I7", "I7", "I7", "IV7", "IV7", "I7", "I7", "V7", "IV7", "I7", "V7"]
      : ["i7", "i7", "i7", "i7", "iv7", "iv7", "i7", "i7", "V7", "iv7", "i7", "V7"];
  }
  if (role === "turnaround") return mode === "major" ? ["V7", "IV7", "I7", "V7"] : ["V7", "iv7", "i7", "V7"];
  if (role === "tag") return mode === "major" ? ["V7", "IV7", "I7", "I7"] : ["V7", "iv7", "i7", "i7"];
  if (role === "cadence") return mode === "major" ? ["V", "I"] : ["V", "i"];
  const canon = role === "solo" || role === "break" ? "verse" : role;
  const options = POOLS[genreId]?.[mode]?.[canon] ?? POOLS.rock[mode][canon] ?? [["I", "IV", "V", "I"]];
  const index = Math.floor(rng() * options.length) % options.length;
  return options[index] ?? ["I", "IV", "V", "I"];
}
