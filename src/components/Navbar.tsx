import { Link } from "@tanstack/react-router";
import { Moon, Sun, Mic2 } from "lucide-react";
import { useTheme } from "@/lib/theme";

export function Navbar() {
  const { theme, toggle } = useTheme();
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

        <div className="flex items-center gap-2">
          <button
            onClick={toggle}
            aria-label="Toggle theme"
            className="relative h-9 w-16 rounded-full border border-border bg-secondary/60 transition-colors hover:bg-secondary"
          >
            <span
              className="absolute top-1 grid h-7 w-7 place-items-center rounded-full bg-accent-grad shadow-glow transition-all duration-300"
              style={{ left: theme === "dark" ? "4px" : "calc(100% - 32px)" }}
            >
              {theme === "dark" ? (
                <Moon className="h-3.5 w-3.5 text-primary-foreground" />
              ) : (
                <Sun className="h-3.5 w-3.5 text-primary-foreground" />
              )}
            </span>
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
