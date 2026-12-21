import crypto from 'crypto';
import path from 'path';

export const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.pdf']);
export const ALLOWED_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);

export interface MagicCheckResult {
  valid: boolean;
  verifiedMime?: string;
  reason?: string;
}

/**
 * Inspects file magic bytes to prevent disguised executable/HTML/script uploads.
 */
export function verifyMagicBytes(buffer: Buffer, filename: string, claimedMime: string): MagicCheckResult {
  const ext = path.extname(filename || '').toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return { valid: false, reason: 'Only JPG, JPEG, PNG, WebP, or PDF files are allowed.' };
  }
  const normalizedMime = (claimedMime || '').split(';')[0].trim().toLowerCase();
  if (normalizedMime && !ALLOWED_MIMES.has(normalizedMime)) {
    return { valid: false, reason: 'Unsupported file type.' };
  }
  if (buffer.length < 12) {
    return { valid: false, reason: 'File is empty or too small to verify.' };
  }

  // JPEG: FF D8 FF
  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  const isPng =
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a;
  // WebP: RIFF....WEBP
  const isWebp =
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP';
  // PDF: %PDF-
  const isPdf = buffer.subarray(0, 5).toString('ascii') === '%PDF-';

  if ((ext === '.jpg' || ext === '.jpeg') && isJpeg) {
    return { valid: true, verifiedMime: 'image/jpeg' };
  }
  if (ext === '.png' && isPng) {
    return { valid: true, verifiedMime: 'image/png' };
  }
  if (ext === '.webp' && isWebp) {
    return { valid: true, verifiedMime: 'image/webp' };
  }
  if (ext === '.pdf' && isPdf) {
    return { valid: true, verifiedMime: 'application/pdf' };
  }

  return {
    valid: false,
    reason: 'File contents do not match the declared JPG, PNG, WebP, or PDF format.',
  };
}

/**
 * Inspects MP4/WebM container headers to prevent disguised non-video uploads.
 */
export function verifyVideoMagicBytes(
  buffer: Buffer,
  filename: string,
  claimedMime: string,
): MagicCheckResult {
  const ext = path.extname(filename || '').toLowerCase();
  if (ext !== '.mp4' && ext !== '.webm') {
    return { valid: false, reason: 'Only MP4 or WebM video files are allowed.' };
  }
  const normalizedMime = (claimedMime || '').split(';')[0].trim().toLowerCase();
  if (normalizedMime && normalizedMime !== 'video/mp4' && normalizedMime !== 'video/webm') {
    return { valid: false, reason: 'Unsupported video type.' };
  }
  if (buffer.length < 16) {
    return { valid: false, reason: 'Video file is empty or too small to verify.' };
  }

  // MP4: 'ftyp' box signature at bytes 4..8
  const isMp4 = buffer.subarray(4, 8).toString('ascii') === 'ftyp';
  // WebM / Matroska EBML header: 1A 45 DF A3
  const isWebm =
    buffer[0] === 0x1a &&
    buffer[1] === 0x45 &&
    buffer[2] === 0xdf &&
    buffer[3] === 0xa3;

  if (ext === '.mp4' && isMp4) {
    return { valid: true, verifiedMime: 'video/mp4' };
  }
  if (ext === '.webm' && isWebm) {
    return { valid: true, verifiedMime: 'video/webm' };
  }
  return {
    valid: false,
    reason: 'File contents do not match a valid MP4 or WebM video.',
  };
}

/**
 * Strips path separators, quotes, and control characters from user-supplied filenames.
 */
export function sanitizeDisplayName(rawName: string): string {
  const base = path.basename(String(rawName || 'attachment'));
  const cleaned = base
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f<>:"/\\|?*]+/g, '_')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return 'attachment';
  return cleaned.length > 120 ? cleaned.slice(0, 120) : cleaned;
}

/**
 * Confines object keys strictly inside baseDir using path.resolve + path.sep boundary check.
 */
export function resolveSafeStoragePath(baseDir: string, objectKey: string): string {
  if (!objectKey || objectKey.includes('..') || objectKey.includes('/') || objectKey.includes('\\')) {
    throw new Error('Invalid object key');
  }
  const normalizedBase = path.resolve(baseDir);
  const resolved = path.resolve(normalizedBase, objectKey);
  if (!resolved.startsWith(normalizedBase + path.sep)) {
    throw new Error('Resolved path escapes storage directory');
  }
  return resolved;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = String(storedHash || '').split(':');
  if (parts.length !== 2) return false;
  const [salt, hexHash] = parts;
  if (!salt || !hexHash) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(hexHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function timingSafeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(String(a), 'utf8');
  const bufB = Buffer.from(String(b), 'utf8');
  if (bufA.length !== bufB.length) {
    // Compare against dummy buffer to avoid fast-return timing leak
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export function isSameOriginAllowed(
  originHeader: string | undefined,
  hostHeader: string | undefined,
  forwardedHostHeader: string | undefined,
): boolean {
  if (!originHeader) {
    // Same-origin non-CORS or server-to-server test request without Origin header
    return true;
  }
  try {
    const parsedOrigin = new URL(originHeader);
    const originHost = parsedOrigin.host.toLowerCase();
    const candidates = [hostHeader, forwardedHostHeader]
      .filter(Boolean)
      .flatMap((v) => String(v).split(',').map((s) => s.trim().toLowerCase()));
    if (candidates.length === 0) return false;
    return candidates.includes(originHost);
  } catch {
    return false;
  }
}

export function escapeHtml(input: string): string {
  return String(input || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export class SlidingWindowRateLimiter {
  private readonly hits = new Map<string, number[]>();
  constructor(
    private readonly maxRequests: number,
    private readonly windowMs: number,
  ) {}

  allow(key: string, now = Date.now()): boolean {
    const windowStart = now - this.windowMs;
    const prev = this.hits.get(key) || [];
    const active = prev.filter((ts) => ts > windowStart);
    if (active.length >= this.maxRequests) {
      this.hits.set(key, active);
      return false;
    }
    active.push(now);
    this.hits.set(key, active);
    return true;
  }
}
