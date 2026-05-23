// Local-only mock auth. Guest mode is the default.
export type User = { email: string; name?: string } | { guest: true };

const KEY = "livesync-user";

export function getUser(): User {
  if (typeof localStorage === "undefined") return { guest: true };
  try {
    const v = localStorage.getItem(KEY);
    if (v) return JSON.parse(v);
  } catch {}
  return { guest: true };
}

export function setUser(u: User) {
  localStorage.setItem(KEY, JSON.stringify(u));
}

export function signOut() {
  localStorage.removeItem(KEY);
}

export function isGuest(u: User): u is { guest: true } {
  return "guest" in u;
}
