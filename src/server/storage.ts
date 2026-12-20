import { randomUUID } from 'node:crypto';
import { config } from './config';

/**
 * Bilder für die NFC-Karten im Supabase-Speicher ablegen.
 *
 * Damit liegen Logos und Fotos auf der eigenen Infrastruktur und nicht bei
 * einem fremden Bilderdienst. Hochgeladen wird ausschließlich hier im
 * Server, mit dem Dienstschlüssel; der Browser bekommt nur die fertige
 * öffentliche Adresse zurück.
 */

/** Erlaubte Bildarten und ihre Dateiendung. */
const TYPES: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
};

/**
 * SVG fehlt bewusst: eine SVG-Datei darf Skript enthalten, und wer die
 * Bildadresse direkt öffnet, führt es im Supabase-Ursprung aus.
 */
export const ALLOWED_TYPES = Object.keys(TYPES);

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

/** Dateiendung zur Bildart, oder null wenn die Art nicht erlaubt ist. */
export function extFor(contentType: unknown): string | null {
  const type = String(contentType ?? '').split(';')[0].trim().toLowerCase();
  return TYPES[type] ?? null;
}

export type UploadError =
  | 'storage_not_configured'
  | 'unsupported_type'
  | 'too_large'
  | 'empty'
  | 'upload_failed';

export interface UploadOk {
  ok: true;
  /** Öffentliche Adresse — genau das, was in die Karte kommt. */
  url: string;
  path: string;
}
export interface UploadFail {
  ok: false;
  error: UploadError;
  /** Kurzer Grund fürs Protokoll, nie der Schlüssel. */
  detail?: string;
}

const base = () => config.supabaseUrl.replace(/\/+$/, '');

/**
 * Prüft Art und Größe, vergibt selbst einen Namen und legt die Datei ab.
 *
 * Der Name kommt nie vom Browser: ein eigener Zufallsname schließt
 * Verzeichniswechsel („../") und das Überschreiben fremder Dateien aus.
 */
export async function uploadImage(bytes: Buffer, contentType: unknown): Promise<UploadOk | UploadFail> {
  if (!config.supabaseUrl || !config.supabaseServiceKey) {
    return { ok: false, error: 'storage_not_configured' };
  }
  const ext = extFor(contentType);
  if (!ext) return { ok: false, error: 'unsupported_type' };
  if (!bytes?.length) return { ok: false, error: 'empty' };
  if (bytes.length > MAX_UPLOAD_BYTES) return { ok: false, error: 'too_large' };

  const bucket = config.storageBucket;
  const path = `${new Date().getFullYear()}/${randomUUID()}.${ext}`;

  let res = await put(bucket, path, bytes, String(contentType).split(';')[0].trim());
  // Beim ersten Mal gibt es den Eimer noch nicht — dann anlegen und erneut.
  if (res.status === 400 || res.status === 404) {
    if (await createBucket(bucket)) res = await put(bucket, path, bytes, String(contentType).split(';')[0].trim());
  }
  if (!res.ok) return { ok: false, error: 'upload_failed', detail: `HTTP ${res.status}` };

  return { ok: true, path, url: publicUrl(bucket, path) };
}

/**
 * Eine hochgeladene Datei wieder entfernen.
 *
 * Gebraucht vom Aufräumlauf: Bilder, die jemand im Gestalter hochgeladen
 * und dann nie bestellt hat. `true` auch, wenn die Datei schon weg war —
 * das Ziel ist „liegt nicht mehr da", nicht „ich habe sie gelöscht".
 */
export async function deleteImage(path: string): Promise<boolean> {
  if (!config.supabaseUrl || !config.supabaseServiceKey || !path) return false;
  try {
    const res = await fetch(`${base()}/storage/v1/object/${config.storageBucket}/${path}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${config.supabaseServiceKey}` },
      signal: AbortSignal.timeout(15_000),
    });
    return res.ok || res.status === 404;
  } catch {
    return false;
  }
}

/** Adresse, unter der die Datei öffentlich liegt. */
export function publicUrl(bucket: string, path: string): string {
  return `${base()}/storage/v1/object/public/${bucket}/${path}`;
}

async function put(bucket: string, path: string, bytes: Buffer, type: string) {
  try {
    return await fetch(`${base()}/storage/v1/object/${bucket}/${path}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.supabaseServiceKey}`,
        'Content-Type': type,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'x-upsert': 'false',
      },
      body: new Uint8Array(bytes),
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    return new Response(null, { status: 599 });
  }
}

/** Öffentlichen Eimer anlegen; true, wenn er danach benutzbar ist. */
async function createBucket(bucket: string): Promise<boolean> {
  try {
    const res = await fetch(`${base()}/storage/v1/bucket`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${config.supabaseServiceKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: bucket, id: bucket, public: true, file_size_limit: MAX_UPLOAD_BYTES, allowed_mime_types: ALLOWED_TYPES }),
      signal: AbortSignal.timeout(15_000),
    });
    // 409 = war schon da; das ist für uns ebenfalls in Ordnung.
    return res.ok || res.status === 409;
  } catch {
    return false;
  }
}

// ── Videos der TV-Tafeln ────────────────────────────────────
/**
 * Videos sind zu groß für den Weg über die Vercel-Funktion (Körper höchstens
 * 4,5 MB). Darum lädt der Browser sie selbst hoch: der Server stellt mit dem
 * Dienstschlüssel eine einmalige, signierte Upload-Adresse für genau einen
 * Pfad aus und vergibt den Namen selbst. Eigener Eimer „tv", weil „cards"
 * nur Bilder bis 5 MB annimmt.
 */
export const VIDEO_BUCKET = 'tv';
/** Videos, Fotos/Plakate für die Tafeln und Musik für den Hintergrund (gleicher Weg, gleiche Liste). */
export const VIDEO_TYPES: Record<string, string> = {
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'audio/mpeg': 'mp3',
  'audio/mp4': 'm4a',
  'audio/x-m4a': 'm4a',
  'audio/ogg': 'ogg',
};
/** Obergrenze von Supabase im Gratis-Tarif je Datei. */
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
/** So sieht ein Pfad aus, den `signVideoUpload` vergeben hat. */
export const VIDEO_PATH = /^\d{4}\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(mp4|webm|jpg|png|webp|mp3|m4a|ogg)$/;

export type VideoSign = { ok: true; path: string; uploadUrl: string; url: string } | UploadFail;

export async function signVideoUpload(contentType: unknown, bytes: unknown): Promise<VideoSign> {
  if (!config.supabaseUrl || !config.supabaseServiceKey) return { ok: false, error: 'storage_not_configured' };
  const ext = VIDEO_TYPES[String(contentType ?? '').split(';')[0].trim().toLowerCase()];
  if (!ext) return { ok: false, error: 'unsupported_type' };
  const size = Number(bytes);
  if (!Number.isFinite(size) || size <= 0) return { ok: false, error: 'empty' };
  if (size > MAX_VIDEO_BYTES) return { ok: false, error: 'too_large' };

  const path = `${new Date().getFullYear()}/${randomUUID()}.${ext}`;
  let res = await sign(path);
  if (res.status === 400 || res.status === 404) {
    if (await createVideoBucket()) res = await sign(path);
  }
  if (!res.ok) return { ok: false, error: 'upload_failed', detail: `HTTP ${res.status}` };
  const data = (await res.json().catch(() => ({}))) as { url?: string };
  if (!data.url?.startsWith('/object/upload/sign/')) return { ok: false, error: 'upload_failed', detail: 'keine Adresse' };
  return { ok: true, path, uploadUrl: `${base()}/storage/v1${data.url}`, url: publicUrl(VIDEO_BUCKET, path) };
}

/** Liegt die Datei wirklich im Speicher? Vor dem Eintragen eines Videos geprüft. */
export async function videoExists(path: string): Promise<boolean> {
  if (!VIDEO_PATH.test(path) || !config.supabaseUrl) return false;
  try {
    const res = await fetch(publicUrl(VIDEO_BUCKET, path), { method: 'HEAD', signal: AbortSignal.timeout(15_000) });
    return res.ok;
  } catch {
    return false;
  }
}

export async function deleteVideo(path: string): Promise<boolean> {
  if (!config.supabaseUrl || !config.supabaseServiceKey || !VIDEO_PATH.test(path)) return false;
  try {
    const res = await fetch(`${base()}/storage/v1/object/${VIDEO_BUCKET}/${path}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${config.supabaseServiceKey}` },
      signal: AbortSignal.timeout(15_000),
    });
    return res.ok || res.status === 404;
  } catch {
    return false;
  }
}

async function sign(path: string) {
  try {
    return await fetch(`${base()}/storage/v1/object/upload/sign/${VIDEO_BUCKET}/${path}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${config.supabaseServiceKey}`, 'Content-Type': 'application/json' },
      body: '{}',
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    return new Response(null, { status: 599 });
  }
}

async function createVideoBucket(): Promise<boolean> {
  try {
    const res = await fetch(`${base()}/storage/v1/bucket`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${config.supabaseServiceKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: VIDEO_BUCKET,
        id: VIDEO_BUCKET,
        public: true,
        file_size_limit: MAX_VIDEO_BYTES,
        allowed_mime_types: Object.keys(VIDEO_TYPES),
      }),
      signal: AbortSignal.timeout(15_000),
    });
    return res.ok || res.status === 409;
  } catch {
    return false;
  }
}
