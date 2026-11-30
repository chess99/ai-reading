import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  EDGE_EXCLUSION_PX,
  evaluateTocSwipe,
  isInEdgeExclusionZone,
  isVerticalScrollDominant,
} from '../lib/toc-swipe-gesture.ts';

test('edge exclusion zone reserves left and right system gesture margins', () => {
  assert.equal(isInEdgeExclusionZone(EDGE_EXCLUSION_PX - 1, 390), true);
  assert.equal(isInEdgeExclusionZone(390 - EDGE_EXCLUSION_PX + 1, 390), true);
  assert.equal(isInEdgeExclusionZone(280, 390), false);
  assert.equal(isInEdgeExclusionZone(EDGE_EXCLUSION_PX, 390), false);
  assert.equal(isInEdgeExclusionZone(390 - EDGE_EXCLUSION_PX, 390), false);
  assert.equal(isInEdgeExclusionZone(30, 60), true);
});

test('vertical scroll dominance cancels horizontal swipe early during diagonal scrolling', () => {
  assert.equal(isVerticalScrollDominant(-12, -32), true);
  assert.equal(isVerticalScrollDominant(-40, 8), false);
  assert.equal(isVerticalScrollDominant(-8, -20), false);
});

test('evaluateTocSwipe(open) requires non-edge left swipe with strict horizontal ratio and timing', () => {
  assert.equal(
    evaluateTocSwipe(
      { startX: 300, startY: 420, endX: 200, endY: 432, elapsedMs: 220, viewportWidth: 390 },
      'open',
    ),
    true,
  );

  // Right edge & left edge starts must be ignored
  assert.equal(
    evaluateTocSwipe(
      { startX: 375, startY: 420, endX: 240, endY: 420, elapsedMs: 200, viewportWidth: 390 },
      'open',
    ),
    false,
  );
  assert.equal(
    evaluateTocSwipe(
      { startX: 15, startY: 420, endX: -80, endY: 420, elapsedMs: 200, viewportWidth: 390 },
      'open',
    ),
    false,
  );

  // Wrong direction, short drag, diagonal thumb arc, and slow drag must be rejected
  assert.equal(
    evaluateTocSwipe(
      { startX: 200, startY: 420, endX: 300, endY: 420, elapsedMs: 200, viewportWidth: 390 },
      'open',
    ),
    false,
  );
  assert.equal(
    evaluateTocSwipe(
      { startX: 300, startY: 420, endX: 260, endY: 420, elapsedMs: 180, viewportWidth: 390 },
      'open',
    ),
    false,
  );
  assert.equal(
    evaluateTocSwipe(
      { startX: 300, startY: 420, endX: 230, endY: 370, elapsedMs: 200, viewportWidth: 390 },
      'open',
    ),
    false,
  );
  assert.equal(
    evaluateTocSwipe(
      { startX: 300, startY: 420, endX: 180, endY: 420, elapsedMs: 950, viewportWidth: 390 },
      'open',
    ),
    false,
  );
});

test('evaluateTocSwipe(close) accepts right swipe inside drawer and rejects edge/diagonal/slow drags', () => {
  assert.equal(
    evaluateTocSwipe(
      { startX: 140, startY: 420, endX: 240, endY: 435, elapsedMs: 200, viewportWidth: 390 },
      'close',
    ),
    true,
  );

  assert.equal(
    evaluateTocSwipe(
      { startX: 12, startY: 420, endX: 140, endY: 420, elapsedMs: 200, viewportWidth: 390 },
      'close',
    ),
    false,
  );
  assert.equal(
    evaluateTocSwipe(
      { startX: 260, startY: 420, endX: 140, endY: 420, elapsedMs: 200, viewportWidth: 390 },
      'close',
    ),
    false,
  );
  assert.equal(
    evaluateTocSwipe(
      { startX: 140, startY: 420, endX: 210, endY: 360, elapsedMs: 200, viewportWidth: 390 },
      'close',
    ),
    false,
  );
  assert.equal(
    evaluateTocSwipe(
      { startX: 140, startY: 420, endX: 260, endY: 420, elapsedMs: 900, viewportWidth: 390 },
      'close',
    ),
    false,
  );
});

test('TableOfContents and BookPageClient wire passive swipe listeners with desktop and prose guards', () => {
  const tocSource = readFileSync(new URL('../components/TableOfContents.tsx', import.meta.url), 'utf8');
  const bookPageSource = readFileSync(new URL('../app/books/[slug]/page-client.tsx', import.meta.url), 'utf8');

  assert.match(tocSource, /addEventListener\('touchstart',\s*onTouchStart,\s*\{\s*passive:\s*true\s*\}/);
  assert.match(tocSource, /addEventListener\('touchmove',\s*onTouchMove,\s*\{\s*passive:\s*true\s*\}/);
  assert.match(tocSource, /addEventListener\('touchend',\s*onTouchEnd,\s*\{\s*passive:\s*true\s*\}/);
  assert.match(tocSource, /shouldIgnoreSwipeTarget/);
  assert.match(tocSource, /hasActiveTextSelection/);
  assert.match(tocSource, /inlineRef\.current\s*&&\s*getComputedStyle\(inlineRef\.current\)\.display\s*!==\s*'none'/);
  assert.match(bookPageSource, /<TableOfContents[^>]*onOpen=\{\(\)\s*=>\s*setIsTocOpen\(true\)\}/);
});
