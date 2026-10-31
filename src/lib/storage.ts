// Dual-mode storage: signed-in users save to Lovable Cloud (database + private
// file storage); guests save on this device (LocalStorage + IndexedDB).
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { sessionSchema, validateAudioFile } from "@/lib/validation";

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

export type BlobKind = "track" | "recording";

const KEY = "livesync-sessions";
const BUCKET = "audio";

export function newId() {
  return crypto.randomUUID();
}

async function currentUserId(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return data.session?.user.id ?? null;
}

// ---------- Local (guest) ----------
export function listLocalSessions(): Session[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}
function saveLocal(s: Session) {
  const all = listLocalSessions().filter((x) => x.id !== s.id);
  all.unshift(s);
  localStorage.setItem(KEY, JSON.stringify(all.slice(0, 50)));
}
function deleteLocal(id: string) {
  localStorage.setItem(KEY, JSON.stringify(listLocalSessions().filter((x) => x.id !== id)));
  deleteLocalBlob(`${id}:track`).catch(() => {});
  deleteLocalBlob(`${id}:recording`).catch(() => {});
}

// ---------- Cloud ----------
type Row = {
  id: string;
  title: string;
  artist: string | null;
  created_at: string;
  duration_sec: number | null;
  lyrics: unknown;
  has_track: boolean;
  has_recording: boolean;
  cover_hue: number | null;
};
function fromRow(r: Row): Session {
  return {
    id: r.id,
    title: r.title,
    artist: r.artist ?? undefined,
    createdAt: new Date(r.created_at).getTime(),
    durationSec: r.duration_sec ?? undefined,
    lyrics: Array.isArray(r.lyrics) ? (r.lyrics as LyricLine[]) : [],
    hasTrack: r.has_track,
    hasRecording: r.has_recording,
    coverHue: r.cover_hue ?? undefined,
  };
}
const COLS = "id,title,artist,created_at,duration_sec,lyrics,has_track,has_recording,cover_hue";
const path = (uid: string, id: string, kind: BlobKind) => `${uid}/${id}/${kind}`;

// ---------- Public API ----------
export async function listSessions(): Promise<Session[]> {
  const uid = await currentUserId();
  if (!uid) return listLocalSessions();
  const { data, error } = await supabase
    .from("sessions")
    .select(COLS)
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw error;
  return (data as Row[]).map(fromRow);
}

export async function getSession(id: string): Promise<Session | undefined> {
  const uid = await currentUserId();
  if (!uid) return listLocalSessions().find((s) => s.id === id);
  const { data, error } = await supabase.from("sessions").select(COLS).eq("id", id).maybeSingle();
  if (error) throw error;
  return data ? fromRow(data as Row) : undefined;
}

export async function saveSession(s: Session): Promise<void> {
  const v = sessionSchema.parse(s);
  const uid = await currentUserId();
  if (!uid) return saveLocal(v);
  const { error } = await supabase.from("sessions").upsert({
    id: v.id,
    user_id: uid,
    title: v.title,
    artist: v.artist || null,
    created_at: new Date(v.createdAt).toISOString(),
    duration_sec: v.durationSec ?? null,
    lyrics: v.lyrics,
    has_track: v.hasTrack,
    has_recording: v.hasRecording,
    cover_hue: v.coverHue ?? null,
  });
  if (error) throw error;
}

export async function deleteSession(id: string): Promise<void> {
  const uid = await currentUserId();
  if (!uid) return deleteLocal(id);
  await supabase.storage.from(BUCKET).remove([path(uid, id, "track"), path(uid, id, "recording")]);
  const { error } = await supabase.from("sessions").delete().eq("id", id);
  if (error) throw error;
}

export async function putAudio(id: string, kind: BlobKind, blob: Blob): Promise<void> {
  const check = await validateAudioFile(blob);
  if (!check.ok) throw new Error(check.reason);
  const uid = await currentUserId();
  if (!uid) return putLocalBlob(`${id}:${kind}`, blob);
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path(uid, id, kind), blob, { upsert: true, contentType: blob.type.split(";")[0] });
  if (error) throw error;
}

export async function getAudio(id: string, kind: BlobKind): Promise<Blob | undefined> {
  const uid = await currentUserId();
  if (!uid) return getLocalBlob(`${id}:${kind}`);
  const { data, error } = await supabase.storage.from(BUCKET).download(path(uid, id, kind));
  if (error) return undefined;
  return data;
}

/** Moves every song saved on this device into the signed-in account. */
export async function importLocalToCloud(onProgress?: (done: number, total: number) => void) {
  const uid = await currentUserId();
  if (!uid) throw new Error("Sign in first.");
  const local = listLocalSessions();
  let done = 0;
  for (const s of local) {
    const track = await getLocalBlob(`${s.id}:track`);
    const rec = await getLocalBlob(`${s.id}:recording`);
    if (track) await putAudio(s.id, "track", track);
    if (rec) await putAudio(s.id, "recording", rec).catch(() => {});
    await saveSession({ ...s, hasTrack: !!track, hasRecording: !!rec && s.hasRecording });
    deleteLocal(s.id);
    onProgress?.(++done, local.length);
  }
  return done;
}

/** Loads one session; `loading` stays true until the first answer arrives. */
export function useSessionRecord(id: string) {
  const [state, setState] = useState<{ session?: Session; loading: boolean; error?: string }>({
    loading: true,
  });
  useEffect(() => {
    let alive = true;
    setState({ loading: true });
    getSession(id)
      .then((session) => alive && setState({ session, loading: false }))
      .catch((e) => alive && setState({ loading: false, error: String(e?.message ?? e) }));
    return () => {
      alive = false;
    };
  }, [id]);
  return state;
}

// ---------- IndexedDB blob store (guest) ----------
const DB_NAME = "livesync";
const STORE = "blobs";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function putLocalBlob(key: string, blob: Blob) {
  const db = await openDB();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(blob, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
async function getLocalBlob(key: string): Promise<Blob | undefined> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const req = tx.objectStore(STORE).get(key);
    req.onsuccess = () => resolve(req.result as Blob | undefined);
    req.onerror = () => reject(req.error);
  });
}
async function deleteLocalBlob(key: string) {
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
