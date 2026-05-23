import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Mic, Plus, Music2, Library, Play, Trash2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { listSessions, deleteSession, fmtTime, type Session } from "@/lib/storage";

export const Route = createFileRoute("/dashboard")({
  component: Dashboard,
  head: () => ({
    meta: [{ title: "Your library — LiveSync" }],
  }),
});

function Dashboard() {
  const [sessions, setSessions] = useState<Session[]>([]);
  useEffect(() => setSessions(listSessions()), []);

  const remove = (id: string) => {
    deleteSession(id);
    setSessions(listSessions());
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="relative">
        <div className="absolute inset-x-0 top-0 h-72 bg-hero opacity-70" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 pb-24 pt-12 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Welcome back</p>
              <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
                Your studio
              </h1>
            </div>
            <Link
              to="/create"
              className="inline-flex items-center gap-2 rounded-full bg-accent-grad px-5 py-3 text-sm font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-[1.02]"
            >
              <Plus className="h-4 w-4" /> New performance
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Tile to="/create" icon={Music2} title="Upload song" subtitle="mp3 or wav" />
            <Tile
              to="/create"
              icon={Mic}
              title="Sing mode"
              subtitle="Start a new take"
              accent
            />
            <Tile to="/dashboard" icon={Library} title="Library" subtitle={`${sessions.length} sessions`} />
          </div>

          <div className="mt-12">
            <h2 className="text-lg font-semibold">Recent performances</h2>
            {sessions.length === 0 ? (
              <div className="mt-4 glass rounded-2xl p-10 text-center">
                <p className="text-muted-foreground">
                  No sessions yet. Upload a track to start your first performance.
                </p>
                <Link
                  to="/create"
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent-grad px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-glow"
                >
                  <Plus className="h-4 w-4" /> Create your first
                </Link>
              </div>
            ) : (
              <ul className="mt-4 divide-y divide-border overflow-hidden rounded-2xl glass">
                {sessions.map((s) => (
                  <li
                    key={s.id}
                    className="flex items-center gap-4 p-4 transition-colors hover:bg-secondary/40"
                  >
                    <div
                      className="h-12 w-12 rounded-xl shadow-glow"
                      style={{
                        background: `linear-gradient(135deg, oklch(0.7 0.2 ${s.coverHue ?? 295}), oklch(0.65 0.2 ${(s.coverHue ?? 295) + 60}))`,
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">{s.title}</div>
                      <div className="truncate text-sm text-muted-foreground">
                        {new Date(s.createdAt).toLocaleString()} ·{" "}
                        {fmtTime(s.durationSec ?? 0)}
                      </div>
                    </div>
                    <Link
                      to="/playback/$id"
                      params={{ id: s.id }}
                      className="hidden items-center gap-1.5 rounded-full glass px-3 py-1.5 text-xs text-foreground/90 hover:bg-secondary sm:inline-flex"
                    >
                      <Play className="h-3.5 w-3.5" /> Replay
                    </Link>
                    <Link
                      to="/sing/$id"
                      params={{ id: s.id }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-accent-grad px-3 py-1.5 text-xs font-semibold text-primary-foreground shadow-glow"
                    >
                      <Mic className="h-3.5 w-3.5" /> Sing
                    </Link>
                    <button
                      onClick={() => remove(s.id)}
                      aria-label="Delete"
                      className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function Tile({
  to,
  icon: Icon,
  title,
  subtitle,
  accent,
}: {
  to: string;
  icon: any;
  title: string;
  subtitle: string;
  accent?: boolean;
}) {
  return (
    <Link
      to={to as any}
      className={`group relative overflow-hidden rounded-2xl p-6 transition-transform hover:-translate-y-0.5 ${
        accent ? "bg-accent-grad shadow-glow" : "glass"
      }`}
    >
      <div
        className={`grid h-10 w-10 place-items-center rounded-xl ${
          accent ? "bg-background/15" : "bg-accent-grad shadow-glow"
        }`}
      >
        <Icon className={`h-4 w-4 ${accent ? "text-primary-foreground" : "text-primary-foreground"}`} />
      </div>
      <div className="mt-4">
        <div className={`text-base font-semibold ${accent ? "text-primary-foreground" : ""}`}>
          {title}
        </div>
        <div className={`text-sm ${accent ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
          {subtitle}
        </div>
      </div>
    </Link>
  );
}
