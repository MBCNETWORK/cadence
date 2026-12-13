import { CIRCLE, diatonic, keyById, pretty, scaleById, scaleNotes, soloIdeas } from "@/lib/theory";

type Props = {
  keyId: string;
  onPick: (id: string) => void;
};

function polar(cx: number, cy: number, r: number, angle: number): [number, number] {
  return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
}

function ring(cx: number, cy: number, inner: number, outer: number, a0: number, a1: number): string {
  const large = a1 - a0 > Math.PI ? 1 : 0;
  const [x0, y0] = polar(cx, cy, outer, a0);
  const [x1, y1] = polar(cx, cy, outer, a1);
  const [x2, y2] = polar(cx, cy, inner, a1);
  const [x3, y3] = polar(cx, cy, inner, a0);
  return `M ${x0} ${y0} A ${outer} ${outer} 0 ${large} 1 ${x1} ${y1} L ${x2} ${y2} A ${inner} ${inner} 0 ${large} 0 ${x3} ${y3} Z`;
}

export function WheelView({ keyId, onPick }: Props) {
  const key = keyById(keyId);
  const relative = keyById(key.relative);
  const homeScale = scaleById(key.mode === "major" ? "major" : "minor");
  const notes = scaleNotes(key, homeScale);
  const chords = diatonic(key);
  const solo = soloIdeas(key, homeScale);
  const cx = 160;
  const cy = 160;
  const slice = (Math.PI * 2) / 12;

  return (
    <div>
      <p className="text-sm leading-relaxed text-mute">
        Outer ring is major. Inner ring is the relative minor. Tap either one.
      </p>
      <svg viewBox="0 0 320 320" className="mx-auto mt-4 w-full max-w-sm" role="group" aria-label="Circle of fifths">
        {CIRCLE.map((pair, index) => {
          const mid = -Math.PI / 2 + index * slice;
          const a0 = mid - slice / 2 + 0.012;
          const a1 = mid + slice / 2 - 0.012;
          const major = keyById(pair.major);
          const minor = keyById(pair.minor);
          const majorOn = keyId === major.id;
          const minorOn = keyId === minor.id;
          const [mx, my] = polar(cx, cy, 126, mid);
          const [nx, ny] = polar(cx, cy, 82, mid);
          return (
            <g key={pair.major}>
              <path
                d={ring(cx, cy, 104, 150, a0, a1)}
                className={majorOn ? "fill-tint stroke-accent" : "fill-card stroke-line"}
                strokeWidth={1}
                role="button"
                tabIndex={0}
                aria-label={major.name}
                aria-pressed={majorOn}
                onClick={() => onPick(major.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onPick(major.id);
                  }
                }}
              />
              <path
                d={ring(cx, cy, 54, 102, a0, a1)}
                className={minorOn ? "fill-tint stroke-accent" : "fill-card stroke-line"}
                strokeWidth={1}
                role="button"
                tabIndex={0}
                aria-label={minor.name}
                aria-pressed={minorOn}
                onClick={() => onPick(minor.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onPick(minor.id);
                  }
                }}
              />
              <text
                x={mx}
                y={my}
                textAnchor="middle"
                dominantBaseline="middle"
                className={`pointer-events-none text-xs font-semibold ${majorOn ? "fill-accent" : "fill-ink"}`}
              >
                {pretty(major.short)}
              </text>
              <text
                x={nx}
                y={ny}
                textAnchor="middle"
                dominantBaseline="middle"
                className={`pointer-events-none text-xs font-medium ${minorOn ? "fill-accent" : "fill-mute"}`}
              >
                {pretty(minor.short)}
              </text>
            </g>
          );
        })}
        <circle cx={cx} cy={cy} r={50} className="fill-card stroke-line" strokeWidth={1} />
        <text x={cx} y={154} textAnchor="middle" className="fill-ink text-lg font-semibold">
          {pretty(key.short)}
        </text>
        <text x={cx} y={176} textAnchor="middle" className="fill-mute text-xs">
          {key.mode}
        </text>
      </svg>

      <section className="mt-4 rounded-card border border-line bg-card p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-mute">This key</p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight">{pretty(key.name)}</h2>
        <p className="mt-1 text-base leading-snug">{key.mood}</p>
        <p className="mt-3 text-sm text-mute">
          Relative {relative.mode} · <span className="font-semibold text-ink">{pretty(relative.name)}</span>
          {" · "}
          {relative.mood}
        </p>
      </section>

      <section className="mt-3 rounded-card border border-line bg-card p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-mute">Notes and what they feel like</p>
        <ul className="mt-2">
          {notes.map((note) => (
            <li key={note.degree} className="flex gap-3 border-b border-line py-3 last:border-b-0">
              <div className="w-14 shrink-0">
                <p className="text-sm font-semibold">{note.degree}</p>
                <p className="text-sm text-mute">{pretty(note.note)}</p>
              </div>
              <div>
                <p className="text-sm font-semibold">
                  {note.name}
                  {note.degree === "6" && key.mode === "major" ? " · relative minor" : ""}
                  {note.degree === "♭3" && key.mode === "minor" ? " · relative major" : ""}
                </p>
                <p className="text-sm leading-snug text-mute">{note.feel}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-3 rounded-card border border-line bg-card p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-mute">Diatonic chords</p>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {chords.map((chord) => (
            <div key={chord.roman} className="rounded-xl bg-fill px-1 py-2 text-center">
              <p className="text-xs font-semibold text-mute">{pretty(chord.roman)}</p>
              <p className="text-sm font-semibold">{pretty(chord.name)}</p>
            </div>
          ))}
        </div>
        {key.mode === "minor" ? (
          <p className="mt-3 text-sm leading-snug text-mute">
            The v above is natural minor. For a stronger ending, make it major: V or V7, from the harmonic minor.
          </p>
        ) : null}
      </section>

      <section className="mt-3 rounded-card border border-line bg-card p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-mute">Where to solo</p>
        <ul className="mt-2">
          {solo.ideas.map((idea) => (
            <li key={idea.heading} className="border-b border-line py-3 last:border-b-0">
              <p className="text-sm font-semibold">
                {idea.heading}
                <span className="font-normal text-mute"> · {pretty(idea.where)}</span>
              </p>
              <p className="text-sm text-ink">{idea.scale}</p>
              <p className="text-sm leading-snug text-mute">{idea.why}</p>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm leading-snug text-mute">
          Over the V chord, shift to {pretty(solo.dominant)}, a fifth up, then come home.
        </p>
      </section>
      <p className="mt-4 text-xs leading-relaxed text-mute">
        These key colors come from the old classical map, the tradition around Schubart. Use them as a start, not a law.
      </p>
    </div>
  );
}
