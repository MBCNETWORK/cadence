import { useEffect, useMemo, useRef, useState } from "react";
import { Check } from "lucide-react";
import { EMOTIONS, GENRES, emotionById, genreById } from "@/lib/catalog";
import { formatClock, generate, usualLead, type Song } from "@/lib/generate";
import { playChart, type PlayHandle } from "@/lib/sound";
import { CIRCLE, SCALES, keyById, pretty, scaleById, spell } from "@/lib/theory";
import { TunerView } from "@/components/tuner-view";
import { WheelView } from "@/components/wheel-view";

type Tab = "write" | "circle" | "tune";
type Picker = "emotion" | "genre" | "key" | null;
type Hearing = number | "all" | null;

const TABS: { id: Tab; label: string }[] = [
  { id: "write", label: "Write" },
  { id: "circle", label: "Circle" },
  { id: "tune", label: "Tune" },
];

export function CadenceApp() {
  const [tab, setTab] = useState<Tab>("write");
  const [emotionId, setEmotionId] = useState<string | null>(null);
  const [genreId, setGenreId] = useState<string | null>(null);
  const [keyId, setKeyId] = useState<string | null>(null);
  const [scaleId, setScaleId] = useState("major");
  const [keyTouched, setKeyTouched] = useState(false);
  const [scaleTouched, setScaleTouched] = useState(false);
  const [seed, setSeed] = useState(1);
  const [picker, setPicker] = useState<Picker>(null);
  const [hydrated, setHydrated] = useState(false);
  const [active, setActive] = useState(-1);
  const [hearing, setHearing] = useState<Hearing>(null);
  const playRef = useRef<PlayHandle | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("cadence-v1");
      if (raw) {
        const saved = JSON.parse(raw) as {
          emotionId?: string;
          genreId?: string;
          keyId?: string;
          scaleId?: string;
          seed?: number;
          keyTouched?: boolean;
          scaleTouched?: boolean;
          started?: boolean;
        };
        if (saved.started) {
        if (saved.emotionId && EMOTIONS.some((item) => item.id === saved.emotionId)) setEmotionId(saved.emotionId);
        if (saved.genreId && GENRES.some((item) => item.id === saved.genreId)) setGenreId(saved.genreId);
        if (saved.keyId && CIRCLE.some((item) => item.major === saved.keyId || item.minor === saved.keyId)) {
          setKeyId(saved.keyId);
        }
        if (saved.keyTouched) setKeyTouched(true);
        if (saved.scaleId && SCALES.some((item) => item.id === saved.scaleId)) {
          setScaleId(saved.scaleId);
        }
        if (saved.scaleTouched) setScaleTouched(true);
        if (typeof saved.seed === "number" && saved.seed > 0) setSeed(saved.seed);
        }
      }
    } catch {
      /* keep defaults */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(
      "cadence-v1",
      JSON.stringify({ emotionId, genreId, keyId, scaleId, seed, keyTouched, scaleTouched, started: Boolean(emotionId && genreId && keyId) }),
    );
  }, [hydrated, emotionId, genreId, keyId, scaleId, seed, keyTouched, scaleTouched]);

  const ready = Boolean(emotionId && genreId && keyId);
  const song = useMemo(
    () =>
      ready
        ? generate({ emotionId: emotionId as string, genreId: genreId as string, keyId: keyId as string, scaleId, seed })
        : null,
    [ready, emotionId, genreId, keyId, scaleId, seed],
  );

  useEffect(() => {
    playRef.current?.stop();
    playRef.current = null;
    setHearing(null);
    setActive(-1);
  }, [song, tab]);

  useEffect(() => () => playRef.current?.stop(), []);

  const emotion = emotionId ? emotionById(emotionId) : null;
  const genre = genreId ? genreById(genreId) : null;
  const key = keyId ? keyById(keyId) : null;
  const lead = genreId ? usualLead(genreId) : null;

  function chooseEmotion(id: string) {
    const next = emotionById(id);
    setEmotionId(id);
    if (!scaleTouched) setScaleId(next.mode === "major" ? "major" : "minor");
    setPicker(null);
  }

  function chooseKey(id: string) {
    setKeyId(id);
    setKeyTouched(true);
    setPicker(null);
  }

  function chooseScale(id: string) {
    setScaleId(id);
    setScaleTouched(true);
  }

  function stop() {
    playRef.current?.stop();
    playRef.current = null;
    setHearing(null);
    setActive(-1);
  }

  function hear(target: Hearing) {
    if (target === null) return;
    if (hearing === target) {
      stop();
      return;
    }
    stop();
    if (!song) return;
    const source = target === "all" ? song.sections : [song.sections[target]];
    setHearing(target);
    setActive(target === "all" ? 0 : target);
    playRef.current = playChart(
      source.map((section) => ({
        times: section.times,
        chords: section.chords.map((chord) => ({ name: chord.name, bars: chord.bars, pcs: chord.pcs })),
      })),
      song.bpm,
      (index) => {
        if (index < 0) {
          setHearing(null);
          setActive(-1);
          return;
        }
        setActive(target === "all" ? index : target);
      },
    );
  }

  const title = tab === "write" ? "Write" : tab === "circle" ? "Circle" : "Tune";

  return (
    <div className="safe-top mx-auto min-h-dvh w-full max-w-3xl px-4 pb-12">
      <header className="pt-5">
        <p className="text-sm font-semibold tracking-tight text-mute">Cadence</p>
        <h1 className="mt-1 text-4xl font-black tracking-tight">{title}</h1>
        <div className="mt-4 grid grid-cols-3 rounded-control bg-card p-1" role="tablist" aria-label="Sections">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`h-11 rounded-lg text-sm font-black ${tab === item.id ? "bg-ink text-paper" : "text-ink"}`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      <main className="mt-6">
        {tab === "write" && song && emotion && genre && key && lead ? (
          <WriteView
            song={song}
            emotionPhrase={emotion.phrase}
            genrePhrase={genre.phrase}
            keyName={pretty(key.name)}
            picker={picker}
            setPicker={setPicker}
            emotionId={emotion.id}
            genreId={genre.id}
            keyId={key.id}
            scaleId={scaleId}
            suggestedKey={emotion.key}
            leadId={lead.id}
            leadName={lead.name}
            active={active}
            hearing={hearing}
            onEmotion={chooseEmotion}
            onGenre={(id) => {
              setGenreId(id);
              setPicker(null);
            }}
            onKey={chooseKey}
            onScale={chooseScale}
            onAnother={() => setSeed((value) => value + 1)}
            onHear={hear}
          />
        ) : null}
        {tab === "write" && !song ? (
          <StartView
            picker={picker}
            setPicker={setPicker}
            emotionId={emotionId}
            genreId={genreId}
            keyId={keyId}
            suggestedKey={emotion?.key ?? null}
            onEmotion={chooseEmotion}
            onGenre={(id) => {
              setGenreId(id);
              setPicker(null);
            }}
            onKey={chooseKey}
          />
        ) : null}
        {tab === "circle" ? <WheelView keyId={keyId ?? "C"} onPick={chooseKey} /> : null}
        {tab === "tune" ? <TunerView /> : null}
      </main>
    </div>
  );
}

function Word({
  children,
  open,
  onClick,
  label,
}: {
  children: string;
  open: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={open}
      aria-label={label}
      className={`mx-0.5 inline-flex min-h-11 items-center rounded-full px-3 align-middle text-lg font-semibold leading-none ${open ? "bg-accent text-paper" : "bg-tint text-accent"}`}
    >
      {children}
    </button>
  );
}

function WriteView({
  song,
  emotionPhrase,
  genrePhrase,
  keyName,
  picker,
  setPicker,
  emotionId,
  genreId,
  keyId,
  scaleId,
  suggestedKey,
  leadId,
  leadName,
  active,
  hearing,
  onEmotion,
  onGenre,
  onKey,
  onScale,
  onAnother,
  onHear,
}: {
  song: Song;
  emotionPhrase: string;
  genrePhrase: string;
  keyName: string;
  picker: Picker;
  setPicker: (picker: Picker) => void;
  emotionId: string;
  genreId: string;
  keyId: string;
  scaleId: string;
  suggestedKey: string;
  leadId: string;
  leadName: string;
  active: number;
  hearing: Hearing;
  onEmotion: (id: string) => void;
  onGenre: (id: string) => void;
  onKey: (id: string) => void;
  onScale: (id: string) => void;
  onAnother: () => void;
  onHear: (target: Hearing) => void;
}) {
  const emotion = emotionById(emotionId);
  const suggested = keyById(suggestedKey);
  const boardRef = useRef<HTMLDivElement>(null);
  const skipBoardScroll = useRef(true);

  useEffect(() => {
    if (skipBoardScroll.current) {
      skipBoardScroll.current = false;
      return;
    }
    boardRef.current?.scrollIntoView({ block: "nearest" });
  }, [scaleId]);

  return (
    <div>
      <h2 className="text-balance text-2xl font-semibold leading-snug tracking-tight md:text-3xl">
        A{" "}
        <Word open={picker === "emotion"} onClick={() => setPicker(picker === "emotion" ? null : "emotion")} label="Choose a feeling">
          {emotionPhrase}
        </Word>{" "}
        song in{" "}
        <Word open={picker === "genre"} onClick={() => setPicker(picker === "genre" ? null : "genre")} label="Choose a style">
          {genrePhrase}
        </Word>
        , key of{" "}
        <Word open={picker === "key"} onClick={() => setPicker(picker === "key" ? null : "key")} label="Choose a key">
          {keyName}
        </Word>
        .
      </h2>
      <p className="mt-3 text-pretty text-sm leading-snug text-mute">Tap a word. {song.keyMood}</p>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onHear("all")}
          className="h-12 rounded-control bg-accent text-sm font-semibold text-paper"
        >
          {hearing === "all" ? "Stop" : "Hear the form"}
        </button>
        <button type="button" onClick={onAnother} className="h-12 rounded-control bg-card text-sm font-semibold shadow-lift">
          Another song
        </button>
      </div>

      {picker === "emotion" ? (
        <div className="mt-3 max-h-80 overflow-y-auto rounded-card border border-line bg-card">
          {EMOTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onEmotion(item.id)}
              className="flex min-h-14 w-full items-center gap-3 border-b border-line px-4 text-left last:border-b-0"
            >
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{item.label}</span>
                <span className="block text-sm text-mute">{item.advice}</span>
              </span>
              {emotionId === item.id ? <Check className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" /> : null}
            </button>
          ))}
        </div>
      ) : null}

      {picker === "genre" ? (
        <div className="mt-3 max-h-80 overflow-y-auto rounded-card border border-line bg-card">
          {GENRES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onGenre(item.id)}
              className="flex min-h-14 w-full items-center gap-3 border-b border-line px-4 text-left last:border-b-0"
            >
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{item.label}</span>
                <span className="block text-sm text-mute">{item.blurb}</span>
              </span>
              {genreId === item.id ? <Check className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" /> : null}
            </button>
          ))}
        </div>
      ) : null}

      {picker === "key" ? (
        <div className="mt-3 rounded-card border border-line bg-card">
          <KeyGrid title="Major" ids={CIRCLE.map((item) => item.major)} selected={keyId} onPick={onKey} />
          <KeyGrid title="Minor" ids={CIRCLE.map((item) => item.minor)} selected={keyId} onPick={onKey} />
        </div>
      ) : null}

      {keyId !== suggestedKey ? (
        <button type="button" onClick={() => onKey(suggestedKey)} className="mt-3 text-left text-sm font-semibold text-accent">
          This feeling usually sits in {pretty(suggested.name)}
        </button>
      ) : null}

      <section className="mt-5 rounded-card bg-card p-4 shadow-lift">
        <p className="text-xs font-semibold uppercase tracking-wide text-mute">
          {song.variantName} · {formatClock(song.seconds)} · {song.bpm} bpm
        </p>
        <p className="mt-2 text-sm leading-relaxed">{song.about}</p>
        <p className="mt-3 text-sm leading-relaxed">
          {song.sections.map((section, index) => (
            <span key={`${section.name}-${index}`}>
              {index > 0 ? <span className="text-mute"> · </span> : null}
              <span className="font-semibold">{section.name}</span>
              <span className="text-mute"> ×{section.times}</span>
            </span>
          ))}
        </p>
        <p className="mt-3 text-sm leading-snug text-mute">{song.advice}</p>
        <p className="mt-2 text-sm text-mute">
          Lead scale · <span className="font-semibold text-ink">{song.scaleName}</span>
          {" · "}
          {song.notes.map((note) => pretty(note.note)).join("  ")}
        </p>
      </section>

      <div className="mt-3 flex flex-col gap-3">
        {song.sections.map((section, index) => (
          <article
            key={`${section.name}-${index}`}
            className={`rounded-card bg-card p-4 shadow-lift ${active === index ? "ring-2 ring-accent" : ""}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-fill text-xs font-semibold tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="font-semibold">{section.name}</h3>
                  <p className="text-sm text-mute">
                    {section.bars} bars · play ×{section.times}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onHear(index)}
                className="flex h-11 items-center px-2 text-sm font-semibold text-accent"
              >
                {hearing === index ? "Stop" : "Hear"}
              </button>
            </div>
            {section.guitarOut ? (
              <p className="mt-3 inline-flex rounded-full bg-tint px-3 py-1 text-xs font-semibold text-accent">Bass only</p>
            ) : null}
            {section.lift ? <p className="mt-3 text-sm font-medium text-accent">{section.lift}</p> : null}
            <div className={`mt-3 grid gap-2 ${section.chords.length === 2 ? "grid-cols-2" : "grid-cols-4"}`}>
              {section.chords.map((chord, chordIndex) => (
                <div key={`${chord.roman}-${chordIndex}`} className="rounded-xl bg-fill px-1 py-3 text-center">
                  <p className="text-xs font-semibold text-mute">{pretty(chord.roman)}</p>
                  <p className="text-lg font-semibold tracking-tight">{pretty(chord.name)}</p>
                  {chord.bars > 1 ? <p className="text-xs text-mute">{chord.bars} bars</p> : null}
                </div>
              ))}
            </div>
            <p className="mt-3 text-sm leading-relaxed">{section.playing}</p>
            {section.bass ? (
              <p className="mt-3 rounded-xl bg-tint px-3 py-3 text-sm leading-relaxed text-ink">{section.bass}</p>
            ) : null}
          </article>
        ))}
      </div>

      <section className="mt-8" ref={boardRef}>
        <h3 className="text-xs font-black uppercase tracking-wide">Solo</h3>
        <p className="mt-1 text-sm text-mute">Pick a scale. The neck and the notes follow.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {SCALES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onScale(item.id)}
              className={`h-11 rounded-full px-4 text-sm font-semibold ${scaleId === item.id ? "bg-ink text-paper" : "bg-card text-ink shadow-lift"}`}
            >
              {item.short}
            </button>
          ))}
        </div>
        {scaleId !== leadId ? (
          <button type="button" onClick={() => onScale(leadId)} className="mt-2 text-left text-sm font-semibold">
            Usual lead for {genreById(genreId).phrase} · {leadName}
          </button>
        ) : null}
        <Fretboard
          root={keyById(keyId).pc}
          flats={keyById(keyId).flats}
          intervals={scaleById(scaleId).intervals}
        />
      </section>

      <section className="mt-3 rounded-card bg-card p-4 shadow-lift">
        <p className="text-xs font-semibold uppercase tracking-wide text-mute">How this scale feels</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {song.notes.map((note) => {
            const lean = emotion.lean.includes(note.degree);
            return (
              <div
                key={note.degree}
                className={`flex h-11 min-w-11 items-center justify-center rounded-full px-3 text-sm font-semibold ${lean ? "bg-accent text-paper" : "bg-fill text-ink"}`}
              >
                {pretty(note.note)}
              </div>
            );
          })}
        </div>
        <ul className="mt-2">
          {song.notes.map((note) => {
            const lean = emotion.lean.includes(note.degree);
            return (
              <li key={note.degree} className="flex gap-3 border-b border-line py-3 last:border-b-0">
                <div className="w-12 shrink-0">
                  <p className="text-sm font-semibold">{note.degree}</p>
                  <p className="text-sm text-mute">{pretty(note.note)}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold">
                    {note.name}
                    {lean ? <span className="text-accent"> · lean here</span> : null}
                  </p>
                  <p className="text-sm leading-snug text-mute">{note.feel}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mt-3 rounded-card bg-card p-4 shadow-lift">
        <p className="text-xs font-semibold uppercase tracking-wide text-mute">Keys to solo in</p>
        <ul className="mt-1">
          {song.ideas.map((idea) => (
            <li key={idea.heading} className="border-b border-line py-3 last:border-b-0">
              <p className="text-sm font-semibold">
                {idea.heading}
                <span className="font-normal text-mute"> · {pretty(idea.where)}</span>
              </p>
              <p className="text-sm">{idea.scale}</p>
              <p className="text-sm leading-snug text-mute">{idea.why}</p>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm leading-snug text-mute">Over the V, solo in {pretty(song.dominant)}, then come home.</p>
      </section>
    </div>
  );
}

function KeyGrid({
  title,
  ids,
  selected,
  onPick,
}: {
  title: string;
  ids: string[];
  selected: string;
  onPick: (id: string) => void;
}) {
  return (
    <div>
      <p className="px-4 pt-3 text-xs font-semibold uppercase tracking-wide text-mute">{title}</p>
      <div className="grid grid-cols-4 gap-2 p-3">
        {ids.map((id) => {
          const item = keyById(id);
          const on = selected === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onPick(id)}
              className={`h-12 rounded-xl text-sm font-semibold ${on ? "bg-ink text-paper" : "bg-fill text-ink"}`}
            >
              {pretty(item.short)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const NECK = [
  { name: "e", pc: 4 },
  { name: "B", pc: 11 },
  { name: "G", pc: 7 },
  { name: "D", pc: 2 },
  { name: "A", pc: 9 },
  { name: "E", pc: 4 },
];

function Fretboard({ root, flats, intervals }: { root: number; flats: boolean; intervals: number[] }) {
  const tones = new Set(intervals.map((step) => (root + step) % 12));
  const scroller = useRef<HTMLDivElement>(null);
  const [fret, setFret] = useState(0);
  const frets = Array.from({ length: 25 }, (_, index) => index);
  const marks = new Set([3, 5, 7, 9, 15, 17, 19, 21]);

  function cellWidth() {
    return scroller.current?.querySelector<HTMLElement>("[data-fret='1']")?.offsetWidth ?? 32;
  }

  function go(next: number) {
    const clamped = Math.max(0, Math.min(24, next));
    setFret(clamped);
    scroller.current?.scrollTo({ left: clamped * cellWidth() });
  }

  return (
    <div className="mt-4">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-xs font-black uppercase tracking-wide">Where to play</p>
        <p className="text-sm font-black tabular-nums">Fret {fret}</p>
      </div>
      <p className="mt-1 text-sm">Black dot is the root. Slide out to fret 24.</p>
      <input
        type="range"
        min={0}
        max={24}
        value={fret}
        aria-label="Fret position"
        onChange={(event) => go(Number(event.target.value))}
        className="mt-3 h-11 w-full accent-ink"
      />
      <div
        ref={scroller}
        className="scroll-x mt-3 rounded-card bg-card p-3 shadow-lift"
        onScroll={(event) => setFret(Math.round(event.currentTarget.scrollLeft / cellWidth()))}
      >
        <div className="w-max">
          <div className="flex">
            <div className="w-8" />
            {frets.map((mark) => (
              <div key={mark} data-fret={mark} className="w-8 text-center text-xs font-black text-mute">
                {mark === 0 ? "" : mark}
              </div>
            ))}
          </div>
          <div className="flex">
            <div className="w-8" />
            {frets.map((mark) => (
              <div key={mark} className="flex h-3 w-8 items-center justify-center gap-0.5">
                {mark === 12 || mark === 24 ? (
                  <>
                    <span className="h-1.5 w-1.5 rounded-full bg-ink" />
                    <span className="h-1.5 w-1.5 rounded-full bg-ink" />
                  </>
                ) : marks.has(mark) ? (
                  <span className="h-1.5 w-1.5 rounded-full bg-ink" />
                ) : null}
              </div>
            ))}
          </div>
          {NECK.map((string, row) => (
            <div key={row} className="flex">
              <div className="flex h-8 w-8 items-center text-xs font-black">{string.name}</div>
              {frets.map((mark) => {
                const pc = (string.pc + mark) % 12;
                const on = tones.has(pc);
                return (
                  <div
                    key={mark}
                    className={`relative flex h-8 w-8 items-center justify-center border-r border-line ${mark === 0 ? "border-l-4" : ""}`}
                  >
                    <span className="absolute inset-x-0 top-1/2 h-px bg-track" />
                    {on ? (
                      <span
                        className={`relative z-10 flex h-6 w-6 items-center justify-center rounded-full text-xs font-black ${pc === root ? "bg-ink text-paper" : "bg-fill text-ink"}`}
                      >
                        {pretty(spell(pc, flats))}
                      </span>
                    ) : null}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StartView({
  picker,
  setPicker,
  emotionId,
  genreId,
  keyId,
  suggestedKey,
  onEmotion,
  onGenre,
  onKey,
}: {
  picker: Picker;
  setPicker: (picker: Picker) => void;
  emotionId: string | null;
  genreId: string | null;
  keyId: string | null;
  suggestedKey: string | null;
  onEmotion: (id: string) => void;
  onGenre: (id: string) => void;
  onKey: (id: string) => void;
}) {
  const rows: { id: Exclude<Picker, null>; label: string; value: string }[] = [
    { id: "emotion", label: "Feeling", value: emotionId ? emotionById(emotionId).label : "Choose" },
    { id: "genre", label: "Style", value: genreId ? genreById(genreId).label : "Choose" },
    { id: "key", label: "Key", value: keyId ? pretty(keyById(keyId).name) : "Choose" },
  ];

  return (
    <div>
      <h2 className="text-balance text-3xl font-black tracking-tight">Pick three things.</h2>
      <p className="mt-2 text-pretty text-sm leading-snug">Feeling, style, and key. The song stays blank until you do.</p>
      <div className="mt-5 overflow-hidden rounded-card bg-card shadow-lift">
        {rows.map((row) => (
          <button
            key={row.id}
            type="button"
            aria-expanded={picker === row.id}
            onClick={() => setPicker(picker === row.id ? null : row.id)}
            className="flex h-14 w-full items-center justify-between border-b border-line px-4 text-left last:border-b-0"
          >
            <span className="font-black tracking-tight">{row.label}</span>
            <span className={row.value === "Choose" ? "font-semibold text-mute" : "font-black"}>{row.value}</span>
          </button>
        ))}
      </div>

      {picker === "emotion" ? (
        <div className="mt-3 max-h-80 overflow-y-auto rounded-card bg-card shadow-lift">
          {EMOTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onEmotion(item.id)}
              className="flex min-h-14 w-full items-center gap-3 border-b border-line px-4 text-left last:border-b-0"
            >
              <span className="min-w-0 flex-1">
                <span className="block font-black">{item.label}</span>
                <span className="block text-sm text-mute">{item.advice}</span>
              </span>
              {emotionId === item.id ? <Check className="h-5 w-5 shrink-0" aria-hidden="true" /> : null}
            </button>
          ))}
        </div>
      ) : null}

      {picker === "genre" ? (
        <div className="mt-3 max-h-80 overflow-y-auto rounded-card bg-card shadow-lift">
          {GENRES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onGenre(item.id)}
              className="flex min-h-14 w-full items-center gap-3 border-b border-line px-4 text-left last:border-b-0"
            >
              <span className="min-w-0 flex-1">
                <span className="block font-black">{item.label}</span>
                <span className="block text-sm text-mute">{item.blurb}</span>
              </span>
              {genreId === item.id ? <Check className="h-5 w-5 shrink-0" aria-hidden="true" /> : null}
            </button>
          ))}
        </div>
      ) : null}

      {picker === "key" ? (
        <div className="mt-3 rounded-card bg-card shadow-lift">
          <KeyGrid title="Major" ids={CIRCLE.map((item) => item.major)} selected={keyId ?? ""} onPick={onKey} />
          <KeyGrid title="Minor" ids={CIRCLE.map((item) => item.minor)} selected={keyId ?? ""} onPick={onKey} />
        </div>
      ) : null}

      {suggestedKey && keyId !== suggestedKey ? (
        <button type="button" onClick={() => onKey(suggestedKey)} className="mt-3 text-left text-sm font-black">
          This feeling usually sits in {pretty(keyById(suggestedKey).name)}
        </button>
      ) : null}
    </div>
  );
}
