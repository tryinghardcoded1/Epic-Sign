import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  HERO_MEDIA_CONFIG,
  formatSlideCounter,
  getNextSlideIndex,
  getPrevSlideIndex,
  resolveHeroMediaMode,
} from '../data/heroMedia';
import { resolveAsset } from '../data/assets';

test('hero media config uses approved timing and subtle zoom bounds', () => {
  assert.equal(HERO_MEDIA_CONFIG.slideDurationMs, 5000);
  assert.equal(HERO_MEDIA_CONFIG.crossfadeMs, 900);
  assert.equal(HERO_MEDIA_CONFIG.zoomScale, 1.045);
  assert.ok(HERO_MEDIA_CONFIG.slides.length >= 4);
});

test('every hero slide points to an existing local asset in public/', () => {
  const publicDir = path.resolve(process.cwd(), 'public');
  const posterPath = path.join(publicDir, HERO_MEDIA_CONFIG.videoPoster.replace(/^\//, ''));
  assert.equal(fs.existsSync(posterPath), true, `Missing poster: ${posterPath}`);

  for (const slide of HERO_MEDIA_CONFIG.slides) {
    const absPath = path.join(publicDir, slide.src.replace(/^\//, ''));
    assert.equal(fs.existsSync(absPath), true, `Missing hero slide asset: ${absPath}`);
    assert.equal(resolveAsset(slide.src), slide.src, `resolveAsset altered direct slide path: ${slide.src}`);
    assert.ok(slide.alt.length > 10, `Slide ${slide.id} needs descriptive alt text`);
  }
});

test('resolveHeroMediaMode falls back cleanly to slideshow when no video or on failure', () => {
  assert.equal(resolveHeroMediaMode([], false), 'slideshow');
  assert.equal(
    resolveHeroMediaMode([{ src: '/videos/reel.mp4', type: 'video/mp4' }], false),
    'video',
  );
  assert.equal(
    resolveHeroMediaMode([{ src: '/videos/reel.mp4', type: 'video/mp4' }], true),
    'slideshow',
  );
});

test('cyclic slide index helpers wrap cleanly in both directions', () => {
  assert.equal(getNextSlideIndex(0, 6), 1);
  assert.equal(getNextSlideIndex(5, 6), 0);
  assert.equal(getPrevSlideIndex(0, 6), 5);
  assert.equal(getPrevSlideIndex(3, 6), 2);
  assert.equal(formatSlideCounter(0, 6), '01 / 06');
  assert.equal(formatSlideCounter(5, 6), '06 / 06');
});
