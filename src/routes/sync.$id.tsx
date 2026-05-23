import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Play, Pause, Mic, Crosshair, RotateCcw, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { fmtTime, getBlob, getSession, saveSession, type LyricLine } from "@/lib/storage";

export const Route = createFileRoute("/sync/$id")({
  component: Sync,
});

function Sync() {
  const { id } = Route.useParams();
  const nav = useNavigate();
  const session = useMemo(() => getSession(id), [id]);
  const [trackUrl, setTrackUrl] = useState<string | null>(null);
  const [lines, setLines] = useState<LyricLine[]>(session?.lyrics ?? []);
  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    let url: string | null = null;
    getBlob(`${id}:track`).then((b) => {
      if (b) {
        url = URL.createObjectURL(b);
        setTrackUrl(url);
      }
    });
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [id]);

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    const t = () => setTime(a.currentTime);
    const d = () => setDuration(a.duration || 0);
    a.addEventListener("timeupdate", t);
    a.addEventListener("loadedmetadata", d);
    return () => {
      a.removeEventListener("timeupdate", t);
      a.removeEventListener("loadedmetadata", d);
    };
  }, [trackUrl]);

  const stamp = () => {
    if (activeIdx >= lines.length) return;
    const next = [...lines];
    next[activeIdx] = { ...next[activeIdx], time: time };
    setLines(next);
    setActiveIdx(Math.min(activeIdx + 1, lines.length - 1));
  };

  const reset = () => {
    setLines(lines.map((l) => ({ ...l, time: -1 })));
    setActiveIdx(0);
  };

  const save = () => {
    if (!session) return;
    saveSession({ ...session, lyrics: lines, durationSec: duration });
    nav({ to: "/sing/$id", params: { id } });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        const a = audioRef.current;
        if (!a) return;
        a.paused ? a.play() : a.pause();
      }
      if (e.code === "Enter") {
        e.preventDefault();
        stamp();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!session) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="mx-auto max-w-3xl px-4 py-24 text-center">
          <p className="text-muted-foreground">Session not found.</p>
          <Link to="/dashboard" className="mt-4 inline-block text-foreground underline">
            Back to library
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="relative">
        <div className="absolute inset-x-0 top-0 h-72 bg-hero opacity-50" aria-hidden />
        <div className="relative mx-auto grid max-w-6xl gap-6 px-4 pb-32 pt-10 sm:px-6 lg:grid-cols-[1fr,360px]">
          <div>
            <div className="text-sm text-muted-foreground">Step 2 of 2 · Sync lyrics</div>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">{session.title}</h1>
            <p className="mt-1 text-muted-foreground">
              Press <kbd className="rounded bg-secondary px-1.5 py-0.5 text-xs">Space</kbd> to
              play/pause, <kbd className="rounded bg-secondary px-1.5 py-0.5 text-xs">Enter</kbd>{" "}
              to timestamp the active line.
            </p>

            <div className="mt-6 max-h-[55vh] overflow-y-auto rounded-2xl glass p-6">
              {lines.length === 0 && (
                <p className="text-center text-muted-foreground">No lyrics yet.</p>
              )}
              <ul className="space-y-3">
                {lines.map((l, i) => (
                  <li
                    key={i}
                    onClick={() => setActiveIdx(i)}
                    className={`group flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 transition-all ${
                      i === activeIdx
                        ? "bg-secondary/70 ring-1 ring-primary/40"
                        : "hover:bg-secondary/40"
                    }`}
                  >
                    <span
                      className={`min-w-[3.5rem] text-xs tabular-nums ${
                        l.time >= 0 ? "text-accent-grad font-semibold" : "text-muted-foreground"
                      }`}
                    >
                      {l.time >= 0 ? fmtTime(l.time) : "--:--"}
                    </span>
                    <span
                      className={`flex-1 ${
                        i === activeIdx ? "text-foreground" : "text-foreground/80"
                      }`}
                    >
                      {l.text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <aside className="space-y-4">
            <div className="glass rounded-2xl p-5">
              <div className="text-sm text-muted-foreground">Track</div>
              <div className="mt-1 truncate font-semibold">{session.title}</div>
              <audio ref={audioRef} src={trackUrl ?? undefined} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
              <div className="mt-4 flex items-center gap-3">
                <button
                  onClick={() => (playing ? audioRef.current?.pause() : audioRef.current?.play())}
                  className="grid h-12 w-12 place-items-center rounded-full bg-accent-grad shadow-glow"
                >
                  {playing ? (
                    <Pause className="h-5 w-5 text-primary-foreground" />
                  ) : (
                    <Play className="h-5 w-5 translate-x-0.5 text-primary-foreground" />
                  )}
                </button>
                <div className="flex-1">
                  <input
                    type="range"
                    min={0}
                    max={duration || 0}
                    value={time}
                    step={0.01}
                    onChange={(e) => {
                      const a = audioRef.current;
                      if (a) a.currentTime = Number(e.target.value);
                    }}
                    className="w-full accent-[oklch(0.78_0.21_295)]"
                  />
                  <div className="mt-1 flex justify-between text-xs tabular-nums text-muted-foreground">
                    <span>{fmtTime(time)}</span>
                    <span>{fmtTime(duration)}</span>
                  </div>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  onClick={stamp}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-accent-grad px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-glow"
                >
                  <Crosshair className="h-4 w-4" /> Tap line
                </button>
                <button
                  onClick={reset}
                  className="inline-flex items-center justify-center gap-2 rounded-full glass px-4 py-2.5 text-sm hover:bg-secondary"
                >
                  <RotateCcw className="h-4 w-4" /> Reset
                </button>
              </div>
            </div>

            <button
              onClick={save}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-accent-grad px-5 py-3.5 text-sm font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-[1.01]"
            >
              <Mic className="h-4 w-4" /> Save & sing
              <ArrowRight className="h-4 w-4" />
            </button>
          </aside>
        </div>
      </main>
    </div>
  );
}
