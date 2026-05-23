import { Link, useNavigate } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { Mic2 } from "lucide-react";
import { setUser } from "@/lib/auth";

export function AuthShell({
  mode,
  children,
}: {
  mode: "signin" | "signup";
  children?: ReactNode;
}) {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setUser({ email });
    nav({ to: "/dashboard" });
  };

  const continueGuest = () => {
    setUser({ guest: true });
    nav({ to: "/dashboard" });
  };

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-background px-4">
      <div className="absolute inset-0 bg-hero opacity-80" aria-hidden />
      <div className="relative w-full max-w-md">
        <Link to="/" className="mb-8 flex items-center justify-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent-grad shadow-glow">
            <Mic2 className="h-4 w-4 text-primary-foreground" />
          </span>
          <span className="text-xl font-semibold">
            Live<span className="text-accent-grad">Sync</span>
          </span>
        </Link>

        <div className="glass rounded-3xl p-8 shadow-glow">
          <h1 className="text-2xl font-semibold tracking-tight">
            {mode === "signin" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {mode === "signin"
              ? "Sign in to sync your performances across devices."
              : "Save your performances and pick up where you left off."}
          </p>

          <form onSubmit={submit} className="mt-6 space-y-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@livesync.app"
              className="w-full rounded-xl bg-secondary/60 px-4 py-3 outline-none ring-ring focus:ring-2"
            />
            <input
              type="password"
              required
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              placeholder="Password"
              className="w-full rounded-xl bg-secondary/60 px-4 py-3 outline-none ring-ring focus:ring-2"
            />
            <button
              type="submit"
              className="w-full rounded-full bg-accent-grad px-5 py-3 text-sm font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-[1.01]"
            >
              {mode === "signin" ? "Sign in" : "Create account"}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
          </div>

          <button
            onClick={continueGuest}
            className="w-full rounded-full glass px-5 py-3 text-sm font-medium hover:bg-secondary"
          >
            Continue as guest
          </button>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {mode === "signin" ? (
              <>
                New here?{" "}
                <Link to="/auth/signup" className="text-foreground underline-offset-4 hover:underline">
                  Create an account
                </Link>
              </>
            ) : (
              <>
                Already have one?{" "}
                <Link to="/auth/signin" className="text-foreground underline-offset-4 hover:underline">
                  Sign in
                </Link>
              </>
            )}
          </p>
          {children}
        </div>
      </div>
    </div>
  );
}
