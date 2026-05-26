import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Upload, Music2, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { newId, putBlob, saveSession } from "@/lib/storage";

export const Route = createFileRoute("/create")({
  component: Create,
  head: () => ({ meta: [{ title: "New performance — LiveSync" }] }),
});

function Create() {
  const nav = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [lyrics, setLyrics] = useState("");
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const pick = (f: File | null | undefined) => {
    if (!f) return;
    if (!f.type.startsWith("audio/")) return;
    setFile(f);
    if (!title) setTitle(f.name.replace(/\.[^.]+$/, ""));
  };

  const submit = async () => {
    if (!file || !title.trim()) return;
    setBusy(true);
    const id = newId();
    await putBlob(`${id}:track`, file);
    const lines = lyrics
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .map((text) => ({ time: -1, text }));
    saveSession({
      id,
      title: title.trim(),
      artist: artist.trim() || undefined,
      createdAt: Date.now(),
      lyrics: lines,
      hasRecording: false,
      hasTrack: true,
      coverHue: Math.floor(Math.random() * 360),
    });
    nav({ to: "/sync/$id", params: { id } });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="relative">
        <div className="absolute inset-x-0 top-0 h-72 bg-hero opacity-60" aria-hidden />
        <div className="relative mx-auto max-w-3xl px-4 pb-24 pt-12 sm:px-6">
          <h1 className="text-4xl font-semibold tracking-tight">New performance</h1>
          <p className="mt-2 text-muted-foreground">
            Drop in a track, name it, paste your lyrics.
          </p>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              pick(e.dataTransfer.files?.[0]);
            }}
            onClick={() => inputRef.current?.click()}
            className={`mt-8 cursor-pointer rounded-3xl border-2 border-dashed p-10 text-center transition-all ${
              dragging
                ? "border-primary bg-secondary/50 ring-glow"
                : "border-border glass hover:bg-secondary/40"
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={(e) => pick(e.target.files?.[0])}
            />
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-accent-grad shadow-glow">
              {file ? (
                <Music2 className="h-6 w-6 text-primary-foreground" />
              ) : (
                <Upload className="h-6 w-6 text-primary-foreground" />
              )}
            </div>
            <p className="mt-4 text-base font-medium">
              {file ? file.name : "Drop an mp3 or wav, or click to browse"}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Stored privately in your browser
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <Field label="Title">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Midnight Drive"
                className="w-full rounded-xl bg-secondary/60 px-4 py-3 outline-none ring-ring focus:ring-2"
              />
            </Field>
            <Field label="Artist (optional)">
              <input
                value={artist}
                onChange={(e) => setArtist(e.target.value)}
                placeholder="You"
                className="w-full rounded-xl bg-secondary/60 px-4 py-3 outline-none ring-ring focus:ring-2"
              />
            </Field>
          </div>

          <Field label="Lyrics" className="mt-4">
            <textarea
              value={lyrics}
              onChange={(e) => setLyrics(e.target.value)}
              rows={12}
              placeholder={"Paste your full lyrics here — verses, chorus, everything.\n\nWe'll automatically split it into lines for syncing."}
              className="w-full resize-none rounded-xl bg-secondary/60 px-4 py-3 leading-relaxed outline-none ring-ring focus:ring-2"
            />
            <span className="mt-2 block text-xs text-muted-foreground">
              Paste the whole song. Each new line becomes one syncable lyric line.
              {lyrics.trim() && (
                <> · <span className="text-foreground/80">{lyrics.split("\n").map(l => l.trim()).filter(Boolean).length} lines detected</span></>
              )}
            </span>
          </Field>

          <button
            disabled={!file || !title.trim() || busy}
            onClick={submit}
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-accent-grad px-7 py-3.5 text-sm font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? "Loading…" : "Continue to sync"} <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </main>
    </div>
  );
}

function Field({
  label,
  children,
  className = "",
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-2 block text-sm font-medium text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}
