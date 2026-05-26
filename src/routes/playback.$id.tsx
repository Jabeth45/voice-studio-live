import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Play, Pause, Download, Mic, ArrowLeft, Volume2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { fmtTime, getBlob, getSession } from "@/lib/storage";

export const Route = createFileRoute("/playback/$id")({
  component: Playback,
});

function Playback() {
  const { id } = Route.useParams();
  const session = useMemo(() => getSession(id), [id]);
  const [trackUrl, setTrackUrl] = useState<string | null>(null);
  const [voiceUrl, setVoiceUrl] = useState<string | null>(null);
  const [voiceReady, setVoiceReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bars, setBars] = useState<number[]>([]);

  const trackRef = useRef<HTMLAudioElement>(null);

  // Web Audio plumbing for the recorded vocal — webm MediaRecorder blobs
  // are unreliable in <audio> (Infinity duration, mute on seek). Decode once
  // and play through a GainNode for rock-solid sync + boost-able level.
  const audioCtxRef = useRef<AudioContext | null>(null);
  const voiceBufferRef = useRef<AudioBuffer | null>(null);
  const voiceSrcRef = useRef<AudioBufferSourceNode | null>(null);
  const voiceGainRef = useRef<GainNode | null>(null);

  const [voiceVol, setVoiceVol] = useState(1.4); // boosted by default so vocals are clearly audible
  const [trackVol, setTrackVol] = useState(0.7);

  useEffect(() => {
    const urls: string[] = [];
    (async () => {
      const t = await getBlob(`${id}:track`);
      if (t) {
        const u = URL.createObjectURL(t);
        urls.push(u);
        setTrackUrl(u);
      }
      const v = await getBlob(`${id}:recording`);
      if (v) {
        const u = URL.createObjectURL(v);
        urls.push(u);
        setVoiceUrl(u);
        try {
          const ab = await v.arrayBuffer();
          const Ctor = (window.AudioContext || (window as any).webkitAudioContext);
          const ctx: AudioContext = new Ctor();
          audioCtxRef.current = ctx;
          const decoded = await ctx.decodeAudioData(ab.slice(0));
          voiceBufferRef.current = decoded;
          setVoiceReady(true);

          // waveform
          const ch = decoded.getChannelData(0);
          const N = 96;
          const block = Math.floor(ch.length / N) || 1;
          const out: number[] = [];
          for (let i = 0; i < N; i++) {
            let sum = 0;
            for (let j = 0; j < block; j++) sum += Math.abs(ch[i * block + j] || 0);
            out.push(sum / block);
          }
          const max = Math.max(...out) || 1;
          setBars(out.map((x) => x / max));
        } catch (e) {
          console.error("voice decode failed", e);
        }
      }
    })();
    return () => {
      urls.forEach(URL.revokeObjectURL);
      try {
        voiceSrcRef.current?.stop();
      } catch {}
      audioCtxRef.current?.close().catch(() => {});
    };
  }, [id]);

  useEffect(() => {
    const a = trackRef.current;
    if (!a) return;
    const t = () => setTime(a.currentTime);
    const d = () => setDuration(a.duration || 0);
    const onEnd = () => {
      stopVoice();
      setPlaying(false);
    };
    a.addEventListener("timeupdate", t);
    a.addEventListener("loadedmetadata", d);
    a.addEventListener("ended", onEnd);
    return () => {
      a.removeEventListener("timeupdate", t);
      a.removeEventListener("loadedmetadata", d);
      a.removeEventListener("ended", onEnd);
    };
  }, [trackUrl]);

  useEffect(() => {
    if (trackRef.current) trackRef.current.volume = trackVol;
  }, [trackVol, trackUrl]);
  useEffect(() => {
    if (voiceGainRef.current) voiceGainRef.current.gain.value = voiceVol;
  }, [voiceVol]);

  const stopVoice = () => {
    try {
      voiceSrcRef.current?.stop();
    } catch {}
    voiceSrcRef.current = null;
  };

  const startVoice = (offsetSec: number) => {
    const ctx = audioCtxRef.current;
    const buf = voiceBufferRef.current;
    if (!ctx || !buf) return;
    stopVoice();
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const gain = voiceGainRef.current ?? ctx.createGain();
    gain.gain.value = voiceVol;
    gain.connect(ctx.destination);
    voiceGainRef.current = gain;
    src.connect(gain);
    const off = Math.max(0, Math.min(offsetSec, buf.duration - 0.05));
    src.start(0, off);
    voiceSrcRef.current = src;
  };

  const toggle = async () => {
    const a = trackRef.current;
    if (!a) return;
    if (a.paused) {
      const ctx = audioCtxRef.current;
      if (ctx?.state === "suspended") await ctx.resume();
      const startAt = a.currentTime;
      await a.play().catch(() => {});
      if (voiceBufferRef.current) startVoice(startAt);
      setPlaying(true);
    } else {
      a.pause();
      stopVoice();
      setPlaying(false);
    }
  };

  const seek = (t: number) => {
    if (trackRef.current) trackRef.current.currentTime = t;
    if (playing && voiceBufferRef.current) startVoice(t);
  };

  const activeIdx = useMemo(() => {
    if (!session) return -1;
    let idx = -1;
    for (let i = 0; i < session.lyrics.length; i++)
      if (session.lyrics[i].time >= 0 && session.lyrics[i].time <= time + 0.05) idx = i;
    return idx;
  }, [session, time]);

  if (!session) {
    return (
      <div className="grid min-h-screen place-items-center bg-background">
        <Link to="/dashboard" className="text-muted-foreground underline">
          Session not found — back to library
        </Link>
      </div>
    );
  }

  const progress = duration ? (time / duration) * 100 : 0;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="relative">
        <div className="absolute inset-x-0 top-0 h-72 bg-hero opacity-60" aria-hidden />
        <audio ref={trackRef} src={trackUrl ?? undefined} preload="auto" playsInline />

        <div className="relative mx-auto grid max-w-6xl gap-6 px-4 pb-24 pt-10 sm:px-6 lg:grid-cols-[1fr,420px]">
          <div>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" /> Library
            </Link>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight">{session.title}</h1>
            <p className="mt-1 text-muted-foreground">
              {voiceUrl
                ? voiceReady
                  ? "Your performance — voice + instrumental mixed live"
                  : "Decoding your vocal take…"
                : "Track only — no recording saved"}
            </p>

            <div className="mt-8 max-h-[55vh] overflow-y-auto rounded-2xl glass p-6">
              <ul className="space-y-3 text-center">
                {session.lyrics.map((l, i) => {
                  const active = i === activeIdx;
                  return (
                    <li
                      key={i}
                      onClick={() => l.time >= 0 && seek(l.time)}
                      className={`cursor-pointer rounded-xl px-3 py-2 text-lg transition-all ${
                        active
                          ? "text-2xl font-semibold text-foreground"
                          : "text-muted-foreground/70 hover:text-foreground"
                      }`}
                      style={
                        active
                          ? { textShadow: "0 0 30px oklch(0.74 0.18 148 / 0.5)", color: "var(--neon)" }
                          : undefined
                      }
                    >
                      {l.text}
                    </li>
                  );
                })}
                {session.lyrics.length === 0 && (
                  <li className="text-muted-foreground">No lyrics in this session.</li>
                )}
              </ul>
            </div>
          </div>

          <aside className="space-y-4">
            <div className="glass rounded-2xl p-6 shadow-glow">
              <div
                className="aspect-square w-full rounded-2xl shadow-glow"
                style={{
                  background: `linear-gradient(135deg, oklch(0.7 0.2 ${session.coverHue ?? 295}), oklch(0.65 0.2 ${(session.coverHue ?? 295) + 60}))`,
                }}
              />

              {/* Waveform */}
              <div className="mt-6 flex h-16 items-center gap-[2px]">
                {(bars.length ? bars : Array.from({ length: 96 }, () => 0.15)).map((b, i) => {
                  const pos = i / 96;
                  const filled = pos <= progress / 100;
                  return (
                    <div
                      key={i}
                      onClick={() => seek(pos * duration)}
                      className="flex-1 cursor-pointer rounded-full transition-colors"
                      style={{
                        height: `${Math.max(4, b * 64)}px`,
                        background: filled
                          ? "var(--grad-accent)"
                          : "oklch(1 0 0 / 0.15)",
                      }}
                    />
                  );
                })}
              </div>

              <div className="mt-3 flex justify-between text-xs tabular-nums text-muted-foreground">
                <span>{fmtTime(time)}</span>
                <span>{fmtTime(duration)}</span>
              </div>

              <div className="mt-6 flex items-center justify-center gap-4">
                <button
                  onClick={toggle}
                  className="grid h-16 w-16 place-items-center rounded-full bg-accent-grad shadow-glow ring-glow transition-transform hover:scale-105"
                >
                  {playing ? (
                    <Pause className="h-6 w-6 text-primary-foreground" />
                  ) : (
                    <Play className="h-6 w-6 translate-x-0.5 text-primary-foreground" />
                  )}
                </button>
              </div>

              {/* Mixer */}
              <div className="mt-6 space-y-3">
                <Mixer
                  label="Your voice"
                  value={voiceVol}
                  onChange={setVoiceVol}
                  max={2}
                  disabled={!voiceUrl}
                  accent
                />
                <Mixer label="Instrumental" value={trackVol} onChange={setTrackVol} max={1} />
              </div>

              {voiceUrl && (
                <button
                  onClick={() => {
                    setVoiceVol(1.6);
                    setTrackVol(0.2);
                  }}
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full glass px-4 py-2 text-xs text-muted-foreground hover:text-foreground"
                >
                  <Volume2 className="h-3.5 w-3.5" /> Solo my voice
                </button>
              )}

              <div className="mt-6 grid grid-cols-2 gap-2">
                {voiceUrl && (
                  <a
                    href={voiceUrl}
                    download={`${session.title}-livesync.webm`}
                    className="inline-flex items-center justify-center gap-2 rounded-full glass px-4 py-2.5 text-sm hover:bg-secondary"
                  >
                    <Download className="h-4 w-4" /> Download
                  </a>
                )}
                <Link
                  to="/sing/$id"
                  params={{ id }}
                  className={`inline-flex items-center justify-center gap-2 rounded-full bg-accent-grad px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-glow ${
                    voiceUrl ? "" : "col-span-2"
                  }`}
                >
                  <Mic className="h-4 w-4" /> {voiceUrl ? "New take" : "Record take"}
                </Link>
              </div>
              {voiceUrl && (
                <p className="mt-3 text-center text-[11px] text-muted-foreground">
                  Vocal boosted to 140%. Slide left if it clips.
                </p>
              )}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

function Mixer({
  label,
  value,
  onChange,
  disabled,
  accent,
  max = 1,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  disabled?: boolean;
  accent?: boolean;
  max?: number;
}) {
  return (
    <div className={`flex items-center gap-3 ${disabled ? "opacity-40" : ""}`}>
      <span className="w-24 shrink-0 text-xs text-muted-foreground">{label}</span>
      <input
        type="range"
        min={0}
        max={max}
        step={0.01}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className={`h-1 w-full appearance-none rounded-full bg-secondary/80 ${
          accent ? "accent-[oklch(0.74_0.18_148)]" : "accent-[oklch(0.72_0.13_235)]"
        }`}
      />
      <span className="w-10 text-right text-xs tabular-nums text-muted-foreground">
        {Math.round((value / max) * 100)}%
      </span>
    </div>
  );
}
