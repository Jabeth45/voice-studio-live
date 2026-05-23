// LocalStorage + IndexedDB blob storage for LiveSync sessions.
// No backend — everything lives in the browser.

export type LyricLine = { time: number; text: string };

export type Session = {
  id: string;
  title: string;
  artist?: string;
  createdAt: number;
  durationSec?: number;
  lyrics: LyricLine[];
  hasRecording: boolean;
  hasTrack: boolean;
  coverHue?: number;
};

const KEY = "livesync-sessions";

export function listSessions(): Session[] {
  if (typeof localStorage === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

export function getSession(id: string): Session | undefined {
  return listSessions().find((s) => s.id === id);
}

export function saveSession(s: Session) {
  const all = listSessions().filter((x) => x.id !== s.id);
  all.unshift(s);
  localStorage.setItem(KEY, JSON.stringify(all.slice(0, 50)));
}

export function deleteSession(id: string) {
  const all = listSessions().filter((x) => x.id !== id);
  localStorage.setItem(KEY, JSON.stringify(all));
  deleteBlob(`${id}:track`).catch(() => {});
  deleteBlob(`${id}:recording`).catch(() => {});
}

export function newId() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

// ---- IndexedDB blob store ----
const DB_NAME = "livesync";
const STORE = "blobs";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore(STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function putBlob(key: string, blob: Blob) {
  const db = await openDB();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(blob, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getBlob(key: string): Promise<Blob | undefined> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const req = tx.objectStore(STORE).get(key);
    req.onsuccess = () => resolve(req.result as Blob | undefined);
    req.onerror = () => reject(req.error);
  });
}

export async function deleteBlob(key: string) {
  const db = await openDB();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export function fmtTime(s: number) {
  if (!isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${r.toString().padStart(2, "0")}`;
}
