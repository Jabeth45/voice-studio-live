import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Mic,
  Music2,
  Sparkles,
  ArrowRight,
  Upload,
  Type,
  Radio,
  Headphones,
  Share2,
  Zap,
  ShieldCheck,
  Github,
  Twitter,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";

export const Route = createFileRoute("/")({
  component: Landing,
  head: () => ({
    meta: [
      { title: "LiveSync — Sing any song, live in your browser" },
      {
        name: "description",
        content:
          "Upload a track, sync lyrics, and record live performances with a Spotify-grade studio. No account required, runs entirely in your browser.",
      },
      { property: "og:title", content: "LiveSync — Sing any song, live" },
      {
        property: "og:description",
        content:
          "A premium karaoke studio in your browser. Real-time mic capture, synced lyrics, instant replay.",
      },
    ],
  }),
});

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Hero />
      <SocialProof />
      <HowItWorks />
      <FeatureShowcase />
      <DemoStrip />
      <Comparison />
      <Testimonials />
      <FAQ />
      <FinalCTA />
      <Footer />
    </div>
  );
}

/* ---------- HERO ---------- */
function Hero() {
  return (
    <main className="relative overflow-hidden">
      <div className="absolute inset-0 bg-hero opacity-90" aria-hidden />
      <div
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,transparent_55%,var(--background))]"
        aria-hidden
      />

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
            Upload an instrumental, drop in lyrics, hit record. LiveSync is a
            premium karaoke studio — synced lyrics, real microphone capture,
            instant replay. Zero account, zero install.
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
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--neon)]" />
              100% local — your voice never leaves your device
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5 text-[var(--neon)]" />
              No signup required
            </span>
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
              <p
                className="text-2xl font-semibold animate-lyric-in"
                style={{ color: "var(--neon)", textShadow: "0 0 30px oklch(0.74 0.18 148 / 0.45)" }}
              >
                Neon lights painting the sky
              </p>
              <p className="text-sm text-muted-foreground">We were never coming back…</p>
            </div>
            <div className="mt-6 flex h-10 items-end gap-[3px]">
              {Array.from({ length: 64 }).map((_, i) => {
                const h = 20 + Math.abs(Math.sin(i * 0.6)) * 80;
                const filled = i < 22;
                return (
                  <div
                    key={i}
                    className="flex-1 rounded-full"
                    style={{
                      height: `${h}%`,
                      background: filled ? "var(--grad-accent)" : "oklch(1 0 0 / 0.12)",
                    }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

/* ---------- SOCIAL PROOF ---------- */
function SocialProof() {
  const stats = [
    { k: "0", v: "Servers needed" },
    { k: "<60s", v: "From upload to first take" },
    { k: "100%", v: "Local, private, yours" },
    { k: "∞", v: "Re-takes, free" },
  ];
  return (
    <section className="border-y border-border/60 bg-secondary/20">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:grid-cols-4 sm:px-6">
        {stats.map((s) => (
          <div key={s.v} className="text-center">
            <div className="text-2xl font-semibold tracking-tight sm:text-3xl">
              <span className="text-accent-grad">{s.k}</span>
            </div>
            <div className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">
              {s.v}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- HOW IT WORKS ---------- */
function HowItWorks() {
  const steps = [
    {
      n: "01",
      icon: Upload,
      title: "Upload your track",
      body: "Drop an mp3 or wav of any instrumental or original. It stays on your device.",
    },
    {
      n: "02",
      icon: Type,
      title: "Paste your lyrics",
      body: "Paste the whole song — we split it into lines. Tap to timestamp each line to the beat.",
    },
    {
      n: "03",
      icon: Radio,
      title: "Record live",
      body: "3-2-1 countdown, the track starts, your mic captures every breath in perfect sync.",
    },
    {
      n: "04",
      icon: Headphones,
      title: "Replay & share",
      body: "Hear your vocal mixed with the instrumental, balance the levels, download the take.",
    },
  ];
  return (
    <section id="how" className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
      <SectionHeader
        eyebrow="How it works"
        title="From silent room to studio take in four steps"
        body="No tutorials, no plugins, no waitlist. The whole loop happens in your browser."
      />
      <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => (
          <div
            key={s.n}
            className="group relative overflow-hidden rounded-2xl glass p-6 transition-transform hover:-translate-y-0.5"
          >
            <div className="absolute -right-6 -top-6 text-7xl font-bold text-foreground/5">
              {s.n}
            </div>
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-accent-grad shadow-glow">
              <s.icon className="h-5 w-5 text-primary-foreground" />
            </div>
            <h3 className="mt-5 text-lg font-semibold">{s.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{s.body}</p>
            {i < steps.length - 1 && (
              <div className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 text-muted-foreground/30 lg:block">
                <ArrowRight className="h-4 w-4" />
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- FEATURE SHOWCASE ---------- */
function FeatureShowcase() {
  return (
    <section className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6">
      <SectionHeader
        eyebrow="The studio"
        title="Designed like Spotify. Tuned like a vocal booth."
        body="Every detail — from the lyric glow to the mic capture chain — is built to put you inside the song."
      />

      <div className="mt-14 grid gap-4 lg:grid-cols-3">
        {/* Big feature */}
        <div className="relative overflow-hidden rounded-3xl glass p-8 shadow-glow lg:col-span-2 lg:row-span-2">
          <div className="absolute inset-0 bg-hero opacity-50" aria-hidden />
          <div className="relative">
            <div className="inline-flex items-center gap-2 rounded-full bg-background/40 px-3 py-1 text-xs text-muted-foreground backdrop-blur">
              <Sparkles className="h-3 w-3" /> Synced lyrics
            </div>
            <h3 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
              Lyrics that breathe with the beat
            </h3>
            <p className="mt-3 max-w-md text-sm text-muted-foreground">
              Active lines glow green, previous lines fade, the next line peeks
              ahead. Tap any line during sync mode to lock it to the timeline.
            </p>
            <div className="mt-8 space-y-3 text-center">
              <p className="text-sm text-muted-foreground">Headlights cutting through the rain</p>
              <p
                className="text-3xl font-semibold animate-lyric-in"
                style={{ color: "var(--neon)", textShadow: "0 0 40px oklch(0.74 0.18 148 / 0.5)" }}
              >
                Singing every word we never said
              </p>
              <p className="text-sm text-muted-foreground">The radio knows our name…</p>
            </div>
          </div>
        </div>

        <FeatureCard
          icon={Mic}
          title="Real mic capture"
          body="Raw mono signal, no auto-gain stomping your dynamics. Hear yourself."
        />
        <FeatureCard
          icon={Music2}
          title="Dual-track mixer"
          body="Independent voice and instrumental faders. Solo your take with one tap."
        />
        <FeatureCard
          icon={ShieldCheck}
          title="Private by design"
          body="Everything lives in your browser — IndexedDB blobs, never uploaded."
        />
        <FeatureCard
          icon={Share2}
          title="Download & share"
          body="Export your vocal take as webm and post it anywhere you want."
        />
      </div>
    </section>
  );
}

function FeatureCard({
  icon: Icon,
  title,
  body,
}: {
  icon: any;
  title: string;
  body: string;
}) {
  return (
    <div className="rounded-2xl glass p-6 transition-transform hover:-translate-y-0.5">
      <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent-grad shadow-glow">
        <Icon className="h-4 w-4 text-primary-foreground" />
      </div>
      <h4 className="mt-4 text-base font-semibold">{title}</h4>
      <p className="mt-1.5 text-sm text-muted-foreground">{body}</p>
    </div>
  );
}

/* ---------- DEMO STRIP (animated waveform band) ---------- */
function DemoStrip() {
  return (
    <section className="relative overflow-hidden border-y border-border/60 bg-secondary/10 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col items-center gap-6 text-center">
          <span className="inline-flex items-center gap-2 rounded-full glass px-3 py-1 text-xs text-muted-foreground">
            <Radio className="h-3.5 w-3.5 text-[var(--neon)]" /> Recording…
          </span>
          <p className="max-w-2xl text-balance text-2xl font-semibold tracking-tight sm:text-3xl">
            Your voice, the instrumental, and a glowing lyric line — all locked
            to a single timeline.
          </p>
          <div className="flex h-16 w-full max-w-3xl items-center gap-[3px]">
            {Array.from({ length: 120 }).map((_, i) => {
              const h = 10 + (Math.sin(i * 0.35) * 0.5 + 0.5) * 90;
              return (
                <div
                  key={i}
                  className="flex-1 rounded-full"
                  style={{
                    height: `${h}%`,
                    background:
                      i % 3 === 0 ? "var(--grad-accent)" : "oklch(1 0 0 / 0.18)",
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- COMPARISON ---------- */
function Comparison() {
  const rows = [
    ["Account required", "No", "Yes"],
    ["Works offline", "Yes", "No"],
    ["Live mic recording", "Yes", "Limited"],
    ["Synced lyrics editor", "Yes", "Premium tier"],
    ["Your audio leaves device", "Never", "Always"],
    ["Setup time", "0 seconds", "Minutes"],
  ];
  return (
    <section className="mx-auto max-w-5xl px-4 py-24 sm:px-6">
      <SectionHeader
        eyebrow="Why LiveSync"
        title="The karaoke app you'd actually keep open"
        body="Most online karaoke tools want your email before they want you to sing. We just want you to sing."
      />
      <div className="mt-12 overflow-hidden rounded-2xl glass">
        <div className="grid grid-cols-3 border-b border-border/60 bg-secondary/30 px-6 py-4 text-xs uppercase tracking-wider text-muted-foreground">
          <div>Feature</div>
          <div className="text-center font-semibold text-foreground">LiveSync</div>
          <div className="text-center">Typical karaoke app</div>
        </div>
        {rows.map(([f, ours, theirs], i) => (
          <div
            key={f}
            className={`grid grid-cols-3 items-center px-6 py-4 text-sm ${
              i % 2 ? "bg-secondary/10" : ""
            }`}
          >
            <div className="text-foreground/90">{f}</div>
            <div className="text-center">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium"
                style={{
                  background: "oklch(0.74 0.18 148 / 0.12)",
                  color: "var(--neon)",
                }}
              >
                {ours}
              </span>
            </div>
            <div className="text-center text-muted-foreground">{theirs}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- TESTIMONIALS ---------- */
function Testimonials() {
  const quotes = [
    {
      q: "Felt like I had a vocal booth in my bedroom. The lyric glow is hypnotic.",
      a: "Maya R.",
      role: "Bedroom singer",
    },
    {
      q: "Zero account, zero ads, just sing. This is what karaoke apps should have been.",
      a: "Daniel K.",
      role: "Songwriter",
    },
    {
      q: "I record demo vocals over my own beats and the sync is genuinely tight.",
      a: "Priya S.",
      role: "Producer",
    },
  ];
  return (
    <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
      <SectionHeader
        eyebrow="Loved by singers"
        title="People are pressing record again"
      />
      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {quotes.map((t) => (
          <figure key={t.a} className="rounded-2xl glass p-6">
            <blockquote className="text-base leading-relaxed text-foreground/90">
              "{t.q}"
            </blockquote>
            <figcaption className="mt-5 flex items-center gap-3">
              <span
                className="grid h-9 w-9 place-items-center rounded-full text-sm font-semibold text-primary-foreground"
                style={{ background: "var(--grad-accent)" }}
              >
                {t.a[0]}
              </span>
              <div>
                <div className="text-sm font-semibold">{t.a}</div>
                <div className="text-xs text-muted-foreground">{t.role}</div>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

/* ---------- FAQ ---------- */
function FAQ() {
  const items = [
    {
      q: "Do I need to sign up?",
      a: "No. Tap 'Continue as guest' and start singing. Accounts are coming for cloud sync but will always be optional.",
    },
    {
      q: "Where is my audio stored?",
      a: "Everything — uploaded tracks and your recordings — stays in your browser via IndexedDB. Nothing is uploaded to any server.",
    },
    {
      q: "What file formats can I upload?",
      a: "Any format your browser's audio engine supports: mp3, wav, ogg, m4a, flac, webm.",
    },
    {
      q: "Can I export my performance?",
      a: "Yes. From the playback screen you can download your vocal take as a webm file and share it anywhere.",
    },
    {
      q: "Does it work on mobile?",
      a: "Yes — Chrome and Safari on phones both support live mic capture. Plug in headphones for cleaner takes.",
    },
  ];
  return (
    <section className="mx-auto max-w-3xl px-4 py-24 sm:px-6">
      <SectionHeader eyebrow="FAQ" title="Questions, answered" />
      <div className="mt-10 divide-y divide-border rounded-2xl glass">
        {items.map((it) => (
          <details key={it.q} className="group px-6 py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-medium">
              {it.q}
              <span className="grid h-7 w-7 place-items-center rounded-full bg-secondary text-muted-foreground transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="mt-3 text-sm text-muted-foreground">{it.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

/* ---------- FINAL CTA ---------- */
function FinalCTA() {
  return (
    <section className="mx-auto max-w-5xl px-4 pb-24 sm:px-6">
      <div className="relative overflow-hidden rounded-3xl glass p-10 text-center shadow-glow sm:p-16">
        <div className="absolute inset-0 bg-hero opacity-80" aria-hidden />
        <div className="relative">
          <h2 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            Your next favorite take is{" "}
            <span className="text-accent-grad">one tap away</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm text-muted-foreground sm:text-base">
            Open the studio, upload a track, and hit record. No friction, no
            paywall, no plugin. Just your voice in the song.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/dashboard"
              className="group inline-flex items-center gap-2 rounded-full bg-accent-grad px-7 py-3.5 text-sm font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-[1.02]"
            >
              <Mic className="h-4 w-4" />
              Open the studio
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              to="/create"
              className="inline-flex items-center gap-2 rounded-full glass px-7 py-3.5 text-sm font-medium hover:bg-secondary"
            >
              Start a new session
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- FOOTER ---------- */
function Footer() {
  return (
    <footer className="border-t border-border/60">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 py-10 text-sm text-muted-foreground sm:flex-row sm:px-6">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-accent-grad">
            <Mic className="h-3 w-3 text-primary-foreground" />
          </span>
          <span className="font-semibold text-foreground">LiveSync</span>
          <span className="ml-2">© {new Date().getFullYear()}</span>
        </div>
        <nav className="flex items-center gap-5">
          <Link to="/dashboard" className="hover:text-foreground">
            Library
          </Link>
          <Link to="/create" className="hover:text-foreground">
            Create
          </Link>
          <a href="#how" className="hover:text-foreground">
            How it works
          </a>
        </nav>
        <div className="flex items-center gap-3">
          <a
            href="#"
            aria-label="Twitter"
            className="grid h-8 w-8 place-items-center rounded-full glass hover:bg-secondary"
          >
            <Twitter className="h-3.5 w-3.5" />
          </a>
          <a
            href="#"
            aria-label="GitHub"
            className="grid h-8 w-8 place-items-center rounded-full glass hover:bg-secondary"
          >
            <Github className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </footer>
  );
}

/* ---------- SHARED ---------- */
function SectionHeader({
  eyebrow,
  title,
  body,
}: {
  eyebrow: string;
  title: string;
  body?: string;
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <span className="text-xs font-medium uppercase tracking-[0.25em] text-muted-foreground">
        {eyebrow}
      </span>
      <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
        {title}
      </h2>
      {body && (
        <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
          {body}
        </p>
      )}
    </div>
  );
}
