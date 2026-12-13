import { useEffect, useRef, useState } from "react";
import { detectPitch, describePitch, playPitch, STRINGS, type PlayHandle } from "@/lib/sound";
import { pretty } from "@/lib/theory";

export function TunerView() {
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"auto" | "string">("string");
  const [stringId, setStringId] = useState<(typeof STRINGS)[number]["id"]>("E2");
  const [freq, setFreq] = useState<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef(0);
  const toneRef = useRef<PlayHandle | null>(null);

  function shutdown() {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    void ctxRef.current?.close();
    ctxRef.current = null;
    setListening(false);
    setFreq(null);
  }

  useEffect(() => () => {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((track) => track.stop());
    void ctxRef.current?.close();
    toneRef.current?.stop();
  }, []);

  async function listen() {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("This browser has no microphone. Play a reference pitch instead.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      const ctx = new AudioContext();
      await ctx.resume();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      streamRef.current = stream;
      ctxRef.current = ctx;
      const buf = new Float32Array(analyser.fftSize);
      const loop = () => {
        analyser.getFloatTimeDomainData(buf);
        setFreq(detectPitch(buf, ctx.sampleRate));
        rafRef.current = requestAnimationFrame(loop);
      };
      rafRef.current = requestAnimationFrame(loop);
      setListening(true);
    } catch {
      setError("Microphone blocked. You can still play a reference pitch for each string.");
    }
  }

  const target = STRINGS.find((item) => item.id === stringId) ?? STRINGS[0];
  const heard = freq ? describePitch(freq) : null;
  const stringCents = freq ? 1200 * Math.log2(freq / target.freq) : 0;
  const autoCents = heard ? heard.cents : 0;
  const cents = mode === "string" ? stringCents : autoCents;
  const clamped = Math.max(-50, Math.min(50, cents));
  const inTune = freq !== null && Math.abs(cents) <= 5;
  const position = freq === null ? 50 : 50 + (clamped / 50) * 40;
  const nearest = STRINGS.reduce(
    (best, item) => {
      if (!freq) return best;
      const delta = Math.abs(1200 * Math.log2(freq / item.freq));
      return delta < best.delta ? { id: item.id, delta } : best;
    },
    { id: target.id, delta: Number.POSITIVE_INFINITY },
  );

  const headline = mode === "string" ? target.name : heard ? pretty(heard.name) : "—";
  const detail = !freq
    ? listening
      ? "Listening"
      : "Play a string, or turn the mic on"
    : mode === "string"
      ? inTune
        ? "In tune"
        : `${Math.abs(Math.round(stringCents))} cents ${stringCents > 0 ? "sharp" : "flat"}`
      : inTune
        ? "In tune"
        : `${Math.abs(autoCents)} cents ${autoCents > 0 ? "sharp" : "flat"}`;

  function sound() {
    toneRef.current?.stop();
    const pitch = mode === "auto" && freq ? freq : target.freq;
    toneRef.current = playPitch(pitch);
  }

  return (
    <div>
      <p className="text-sm leading-relaxed text-mute">Standard tuning. The needle centers when you are within 5 cents.</p>
      <div className="mt-4 grid grid-cols-2 rounded-control bg-fill p-1" role="tablist" aria-label="Tuner mode">
        {(
          [
            ["string", "String"],
            ["auto", "Auto"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={mode === id}
            onClick={() => setMode(id)}
            className={`h-9 rounded-lg text-sm font-semibold ${mode === id ? "bg-card text-ink shadow-lift" : "text-mute"}`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-8 text-center">
        <p className="text-sm font-medium text-mute">{mode === "string" ? `${target.name}${target.octave}` : "Nearest note"}</p>
        <p className={`mt-1 text-8xl font-semibold tracking-tight tabular-nums ${inTune ? "text-accent" : "text-ink"}`}>{headline}</p>
        <p className={`mt-1 text-base font-medium ${inTune ? "text-accent" : "text-mute"}`}>{detail}</p>
      </div>

      <div className="relative mx-auto mt-8 h-16 w-full max-w-sm" aria-hidden="true">
        <div className="absolute top-1/2 right-0 left-0 h-1.5 -translate-y-1/2 rounded-full bg-fill" />
        <div className="absolute top-1/2 left-1/2 h-8 w-0.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-track" />
        <div
          className={`absolute top-1/2 h-10 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full ${freq === null ? "bg-track" : inTune ? "bg-accent" : "bg-ink"}`}
          style={{ left: `${position}%` }}
        />
      </div>
      <div className="mx-auto flex w-full max-w-sm justify-between text-xs font-medium text-mute">
        <span>Flat</span>
        <span>In tune</span>
        <span>Sharp</span>
      </div>

      <div className="mt-8 grid grid-cols-6 gap-2">
        {STRINGS.map((item) => {
          const selected = item.id === stringId;
          const matched = listening && nearest.id === item.id && nearest.delta < 20;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setStringId(item.id);
                setMode("string");
              }}
              className={`flex h-16 flex-col items-center justify-center rounded-xl text-base font-semibold ${selected ? "bg-ink text-paper" : "border border-line bg-card text-ink"} ${matched && !selected ? "ring-2 ring-accent" : ""}`}
            >
              {item.name}
              <span className={`text-xs font-medium ${selected ? "text-paper/70" : "text-mute"}`}>{item.octave}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <button type="button" onClick={sound} className="h-12 rounded-control border border-line bg-card text-sm font-semibold">
          Play pitch
        </button>
        {listening ? (
          <button type="button" onClick={shutdown} className="h-12 rounded-control bg-ink text-sm font-semibold text-paper">
            Stop mic
          </button>
        ) : (
          <button type="button" onClick={() => void listen()} className="h-12 rounded-control bg-ink text-sm font-semibold text-paper">
            Listen
          </button>
        )}
      </div>
      {error ? <p className="mt-3 text-sm leading-snug text-mute">{error}</p> : null}
    </div>
  );
}
