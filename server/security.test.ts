import assert from 'node:assert/strict';
import path from 'node:path';
import test from 'node:test';
import {
  SlidingWindowRateLimiter,
  hashPassword,
  isSameOriginAllowed,
  resolveSafeStoragePath,
  sanitizeDisplayName,
  verifyMagicBytes,
  verifyPassword,
} from './security';

test('verifyMagicBytes accepts valid JPEG/PNG/WebP/PDF and rejects disguised files', () => {
  const validJpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01]);
  assert.equal(verifyMagicBytes(validJpeg, 'front.jpg', 'image/jpeg').valid, true);

  const validPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d]);
  assert.equal(verifyMagicBytes(validPng, 'logo.png', 'image/png').valid, true);

  const validWebp = Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WEBP'), Buffer.alloc(4)]);
  assert.equal(verifyMagicBytes(validWebp, 'van.webp', 'image/webp').valid, true);

  const validPdf = Buffer.from('%PDF-1.7\n1 0 obj\n<<>>\nendobj');
  assert.equal(verifyMagicBytes(validPdf, 'artwork.pdf', 'application/pdf').valid, true);

  // Disguised HTML renamed to .jpg
  const fakeJpg = Buffer.from('<html><script>alert(1)</script></html>');
  assert.equal(verifyMagicBytes(fakeJpg, 'evil.jpg', 'image/jpeg').valid, false);
  // Disguised text renamed to .pdf
  const fakePdf = Buffer.from('hello world not a pdf document');
  assert.equal(verifyMagicBytes(fakePdf, 'fake.pdf', 'application/pdf').valid, false);
});

test('sanitizeDisplayName and resolveSafeStoragePath prevent path traversal', () => {
  assert.equal(sanitizeDisplayName('../../etc/passwd'), 'passwd');
  const base = path.resolve('/tmp/private_test_uploads');
  assert.throws(() => resolveSafeStoragePath(base, '../secret.json'));
  assert.throws(() => resolveSafeStoragePath(base, 'sub/file.png'));
  const ok = resolveSafeStoragePath(base, '123e4567-e89b-12d3-a456-426614174000.png');
  assert.ok(ok.startsWith(base + path.sep));
});

test('scrypt password hashing verifies matching password and rejects wrong password', () => {
  const hash = hashPassword('StrongPasscode123!');
  assert.equal(verifyPassword('StrongPasscode123!', hash), true);
  assert.equal(verifyPassword('WrongPasscode', hash), false);
});

test('origin check and sliding-window rate limiter enforce safeguards', () => {
  assert.equal(isSameOriginAllowed('http://localhost:3000', 'localhost:3000', undefined), true);
  assert.equal(isSameOriginAllowed('https://evil.example', 'localhost:3000', undefined), false);

  const limiter = new SlidingWindowRateLimiter(2, 1000);
  assert.equal(limiter.allow('ip1', 100), true);
  assert.equal(limiter.allow('ip1', 200), true);
  assert.equal(limiter.allow('ip1', 300), false);
  assert.equal(limiter.allow('ip1', 1500), true);
});
