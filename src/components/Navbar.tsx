import { Link } from "@tanstack/react-router";
import { Mic2, Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/theme";

export function Navbar() {
  const { theme, toggle } = useTheme();
  const isDark = theme === "dark";
  return (
    <header className="sticky top-0 z-40 glass">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="group flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent-grad shadow-glow">
            <Mic2 className="h-4 w-4 text-primary-foreground" />
          </span>
          <span className="text-lg font-semibold tracking-tight">
            Live<span className="text-accent-grad">Sync</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm text-muted-foreground sm:flex">
          <Link
            to="/dashboard"
            className="transition-colors hover:text-foreground"
            activeProps={{ className: "text-foreground" }}
          >
            Library
          </Link>
          <Link
            to="/create"
            className="transition-colors hover:text-foreground"
            activeProps={{ className: "text-foreground" }}
          >
            Create
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          {/* Apple-style minimal pill toggle */}
          <button
            onClick={toggle}
            role="switch"
            aria-checked={!isDark}
            aria-label="Toggle theme"
            className="relative h-7 w-12 rounded-full border border-border bg-secondary/70 transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span
              className="absolute top-0.5 h-5 w-5 rounded-full bg-foreground shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ transform: isDark ? "translateX(2px)" : "translateX(22px)" }}
            />
          </button>
          <Link
            to="/auth/signin"
            className="hidden rounded-full border border-border px-4 py-1.5 text-sm text-foreground/90 transition-colors hover:bg-secondary sm:inline-block"
          >
            Sign in
          </Link>
        </div>
      </div>
    </header>
  );
}
