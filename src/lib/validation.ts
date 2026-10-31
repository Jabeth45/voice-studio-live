import { z } from "zod";

// Shared limits — mirrored by database CHECK constraints and the storage bucket limit.
export const LIMITS = {
  titleMax: 120,
  artistMax: 120,
  lyricLinesMax: 2000,
  lyricLineMax: 300,
  audioMaxBytes: 50 * 1024 * 1024,
} as const;

export const ALLOWED_AUDIO_TYPES = [
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/x-wav",
  "audio/wave",
  "audio/ogg",
  "audio/webm",
  "audio/mp4",
  "audio/x-m4a",
  "audio/m4a",
  "audio/aac",
  "audio/flac",
  "audio/x-flac",
] as const;

export const lyricLineSchema = z.object({
  time: z.number().finite().min(-1).max(3600),
  text: z.string().trim().min(1).max(LIMITS.lyricLineMax),
});

export const sessionSchema = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(1, "Title is required").max(LIMITS.titleMax, "Title is too long"),
  artist: z.string().trim().max(LIMITS.artistMax, "Artist is too long").optional(),
  createdAt: z.number().int().nonnegative(),
  durationSec: z.number().finite().min(0).max(3600).optional(),
  lyrics: z.array(lyricLineSchema).max(LIMITS.lyricLinesMax, "Too many lyric lines"),
  hasRecording: z.boolean(),
  hasTrack: z.boolean(),
  coverHue: z.number().int().min(0).max(360).optional(),
});

export type AudioCheck = { ok: true } | { ok: false; reason: string };

/** Checks declared type, size, and the file's real header bytes (magic numbers). */
export async function validateAudioFile(file: Blob): Promise<AudioCheck> {
  const type = (file.type || "").split(";")[0].toLowerCase();
  if (!ALLOWED_AUDIO_TYPES.includes(type as (typeof ALLOWED_AUDIO_TYPES)[number])) {
    return { ok: false, reason: "Please choose an MP3, WAV, M4A, OGG, FLAC or WebM audio file." };
  }
  if (file.size === 0) return { ok: false, reason: "That file is empty." };
  if (file.size > LIMITS.audioMaxBytes) return { ok: false, reason: "Audio must be 50 MB or smaller." };
  const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (!looksLikeAudio(head)) return { ok: false, reason: "That file doesn't look like real audio." };
  return { ok: true };
}

export function looksLikeAudio(b: Uint8Array): boolean {
  const s = (o: number, str: string) => [...str].every((c, i) => b[o + i] === c.charCodeAt(0));
  if (s(0, "ID3")) return true; // MP3 with ID3 tag
  if (b[0] === 0xff && (b[1] & 0xe0) === 0xe0) return true; // MPEG/AAC frame sync
  if (s(0, "RIFF") && s(8, "WAVE")) return true;
  if (s(0, "OggS")) return true;
  if (s(0, "fLaC")) return true;
  if (s(4, "ftyp")) return true; // MP4/M4A
  if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return true; // WebM/Matroska
  return false;
}

/** Only allow same-origin relative paths as post-login destinations (blocks open redirects). */
export function safeRedirectPath(p: unknown, fallback = "/dashboard"): string {
  if (typeof p !== "string" || !p.startsWith("/") || p.startsWith("//") || p.includes("\\")) return fallback;
  return p;
}
