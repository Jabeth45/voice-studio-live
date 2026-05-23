import { createFileRoute, Link } from "@tanstack/react-router";
import { Mic, Music2, Sparkles, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/Navbar";

export const Route = createFileRoute("/")({
  component: Landing,
  head: () => ({
    meta: [
      { title: "LiveSync — sing any song, live" },
      {
        name: "description",
        content:
          "Upload a track, sync lyrics, and record live performances. Spotify-grade UI, zero friction.",
      },
    ],
  }),
});

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="relative overflow-hidden">
        <div className="absolute inset-0 bg-hero opacity-90" aria-hidden />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,transparent_55%,var(--background))]" aria-hidden />

        <section className="relative mx-auto max-w-7xl px-4 pb-24 pt-20 sm:px-6 sm:pt-28">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full glass px-3 py-1 text-xs font-medium text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-[oklch(0.78_0.21_295)]" />
              Live singing, in your browser
            </span>
            <h1 className="mt-6 text-5xl font-semibold tracking-tight sm:text-7xl">
              Sing any song.
              <br />
              <span className="text-accent-grad">Live, in sync.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-balance text-base text-muted-foreground sm:text-lg">
              Upload an instrumental, drop in lyrics, hit record. LiveSync gives
              you a premium karaoke studio with real-time synced lyrics — no
              account required.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/dashboard"
                className="group inline-flex items-center gap-2 rounded-full bg-accent-grad px-7 py-3.5 text-sm font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-[1.02]"
              >
                <Mic className="h-4 w-4" />
                Start singing
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-full glass px-7 py-3.5 text-sm font-medium text-foreground/90 transition-colors hover:bg-secondary"
              >
                Continue as guest
              </Link>
              <Link
                to="/auth/signin"
                className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                Sign in
              </Link>
            </div>
          </div>

          {/* Floating player mockup */}
          <div className="relative mx-auto mt-20 max-w-4xl">
            <div className="glass rounded-3xl p-6 shadow-glow">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-2xl bg-accent-grad shadow-glow" />
                <div className="flex-1">
                  <div className="text-sm text-muted-foreground">Now performing</div>
                  <div className="text-lg font-semibold">Midnight Drive</div>
                </div>
                <div className="grid h-12 w-12 place-items-center rounded-full bg-accent-grad shadow-glow animate-pulse-glow">
                  <Mic className="h-5 w-5 text-primary-foreground" />
                </div>
              </div>
              <div className="mt-6 space-y-2 text-center font-display">
                <p className="text-sm text-muted-foreground">Driving through the night</p>
                <p className="text-2xl font-semibold animate-lyric-in">
                  Neon lights painting the sky
                </p>
                <p className="text-sm text-muted-foreground">We were never coming back…</p>
              </div>
              <div className="mt-6 h-1.5 w-full rounded-full bg-secondary">
                <div className="h-full w-1/3 rounded-full bg-accent-grad" />
              </div>
            </div>
          </div>

          {/* Feature row */}
          <div className="mt-24 grid gap-4 sm:grid-cols-3">
            {[
              {
                icon: Music2,
                title: "Drop in any track",
                body: "Upload an mp3 or wav. Original or instrumental — your call.",
              },
              {
                icon: Sparkles,
                title: "Sync lyrics in seconds",
                body: "Tap to timestamp lines. Watch them light up as you sing.",
              },
              {
                icon: Mic,
                title: "Record live, replay later",
                body: "Real microphone capture, perfectly aligned to the track.",
              },
            ].map((f) => (
              <div key={f.title} className="glass rounded-2xl p-6">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent-grad shadow-glow">
                  <f.icon className="h-4 w-4 text-primary-foreground" />
                </div>
                <h3 className="mt-4 text-base font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{f.body}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
