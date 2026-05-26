import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Mic, Square, X } from "lucide-react";
import { fmtTime, getBlob, getSession, putBlob, saveSession } from "@/lib/storage";

export const Route = createFileRoute("/sing/$id")({
  component: Sing,
});

function Sing() {
  const { id } = Route.useParams();
  const nav = useNavigate();
  const session = useMemo(() => getSession(id), [id]);
  const [trackUrl, setTrackUrl] = useState<string | null>(null);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [recording, setRecording] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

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
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [id]);

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    const t = () => setTime(a.currentTime);
    const d = () => setDuration(a.duration || 0);
    a.addEventListener("timeupdate", t);
    a.addEventListener("loadedmetadata", d);
    a.addEventListener("ended", stop);
    return () => {
      a.removeEventListener("timeupdate", t);
      a.removeEventListener("loadedmetadata", d);
      a.removeEventListener("ended", stop);
    };
  }, [trackUrl]);

  const start = async () => {
    setError(null);
    try {
      // Capture raw vocal — disable browser processing that often nukes singing
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
          channelCount: 1,
        } as MediaTrackConstraints,
      });
      streamRef.current = stream;
      const mime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : "audio/webm";
      const rec = new MediaRecorder(stream, { mimeType: mime });
      chunksRef.current = [];
      rec.ondataavailable = (e) => e.data.size && chunksRef.current.push(e.data);
      rec.onstop = onStop;
      recRef.current = rec;

      // 3-2-1 countdown
      for (let n = 3; n >= 1; n--) {
        setCountdown(n);
        await new Promise((r) => setTimeout(r, 700));
      }
      setCountdown(null);

      rec.start();
      const a = audioRef.current!;
      a.currentTime = 0;
      await a.play();
      setRecording(true);
    } catch (e: any) {
      setError(e?.message || "Microphone access denied.");
    }
  };

  const stop = () => {
    audioRef.current?.pause();
    if (recRef.current && recRef.current.state !== "inactive") {
      recRef.current.stop();
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    setRecording(false);
  };

  const onStop = async () => {
    const blob = new Blob(chunksRef.current, { type: "audio/webm" });
    if (!session || blob.size === 0) return;
    await putBlob(`${id}:recording`, blob);
    saveSession({ ...session, hasRecording: true, durationSec: duration || session.durationSec });
    nav({ to: "/playback/$id", params: { id } });
  };

  // Find active lyric
  const activeIdx = useMemo(() => {
    if (!session) return -1;
    let idx = -1;
    for (let i = 0; i < session.lyrics.length; i++) {
      const l = session.lyrics[i];
      if (l.time >= 0 && l.time <= time + 0.05) idx = i;
    }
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
  const cur = session.lyrics[activeIdx];
  const next = session.lyrics[activeIdx + 1];
  const prev = session.lyrics[activeIdx - 1];

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <div className="absolute inset-0 bg-hero opacity-90" aria-hidden />
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          background:
            "radial-gradient(60% 60% at 50% 50%, oklch(0.5 0.22 295 / 0.35), transparent 70%)",
          opacity: recording ? 1 : 0.3,
        }}
        aria-hidden
      />

      <audio ref={audioRef} src={trackUrl ?? undefined} />

      <button
        onClick={() => {
          stop();
          nav({ to: "/dashboard" });
        }}
        className="absolute right-6 top-6 z-10 grid h-10 w-10 place-items-center rounded-full glass hover:bg-secondary"
        aria-label="Exit"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="relative mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-between px-4 py-16 sm:px-6">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
            Sing mode
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">{session.title}</h1>
        </div>

        <div className="flex w-full flex-1 flex-col items-center justify-center text-center">
          {countdown !== null ? (
            <div className="text-9xl font-bold text-accent-grad animate-lyric-in" key={countdown}>
              {countdown}
            </div>
          ) : (
            <>
              <p className="text-base text-muted-foreground sm:text-lg">
                {prev?.text ?? " "}
              </p>
              <p
                key={activeIdx}
                className="my-6 text-balance text-4xl font-semibold leading-tight text-foreground sm:text-6xl animate-lyric-in"
                style={{ textShadow: recording ? "0 0 40px oklch(0.74 0.18 148 / 0.55)" : undefined }}
              >
                {cur?.text ?? (recording ? "…" : "Ready when you are")}
              </p>
              <p className="text-base text-muted-foreground sm:text-lg">
                {next?.text ?? " "}
              </p>
            </>
          )}
          {error && <p className="mt-6 text-sm text-destructive">{error}</p>}
        </div>

        <div className="w-full max-w-xl">
          <div className="mb-4 flex items-center justify-between text-xs tabular-nums text-muted-foreground">
            <span>{fmtTime(time)}</span>
            <span
              className={`inline-flex items-center gap-2 ${recording ? "text-destructive" : ""}`}
            >
              {recording && (
                <span className="h-2 w-2 animate-pulse rounded-full bg-destructive" />
              )}
              {recording ? "REC" : "Idle"}
            </span>
            <span>{fmtTime(duration)}</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary/60">
            <div
              className="h-full rounded-full bg-accent-grad transition-[width] duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="mt-8 flex items-center justify-center">
            {!recording ? (
              <button
                onClick={start}
                disabled={!trackUrl || countdown !== null}
                className="group grid h-24 w-24 place-items-center rounded-full bg-accent-grad shadow-glow ring-glow transition-transform hover:scale-105 disabled:opacity-50"
              >
                <Mic className="h-10 w-10 text-primary-foreground" />
              </button>
            ) : (
              <button
                onClick={stop}
                className="grid h-24 w-24 place-items-center rounded-full bg-destructive shadow-glow animate-pulse-glow transition-transform hover:scale-105"
              >
                <Square className="h-9 w-9 fill-destructive-foreground text-destructive-foreground" />
              </button>
            )}
          </div>
          <p className="mt-4 text-center text-xs text-muted-foreground">
            {recording ? "Tap stop to finish your take" : "Tap to start — track + mic launch together"}
          </p>
        </div>
      </div>
    </div>
  );
}
