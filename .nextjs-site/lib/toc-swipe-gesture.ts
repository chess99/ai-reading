export const EDGE_EXCLUSION_PX = 32;
export const OPEN_MIN_DISTANCE_PX = 64;
export const OPEN_HORIZONTAL_RATIO = 2.2;
export const CLOSE_MIN_DISTANCE_PX = 56;
export const CLOSE_HORIZONTAL_RATIO = 1.8;
export const MAX_SWIPE_DURATION_MS = 800;
export const VERTICAL_LOCK_THRESHOLD_PX = 24;
export const SCROLLABLE_PROSE_SELECTOR = '.markdown-table-wrapper, pre, .katex-display';

export interface SwipeSample {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  elapsedMs: number;
  viewportWidth: number;
}

/** Avoid colliding with iOS Safari and Android edge back/forward gestures. */
export function isInEdgeExclusionZone(
  startX: number,
  viewportWidth: number,
  marginPx = EDGE_EXCLUSION_PX,
): boolean {
  return viewportWidth <= marginPx * 2 || startX < marginPx || startX > viewportWidth - marginPx;
}

/** Cancel horizontal swipe tracking early once vertical scrolling dominates. */
export function isVerticalScrollDominant(
  deltaX: number,
  deltaY: number,
  thresholdPx = VERTICAL_LOCK_THRESHOLD_PX,
): boolean {
  return Math.abs(deltaY) > thresholdPx && Math.abs(deltaY) > Math.abs(deltaX);
}

/** Evaluate whether a completed touch swipe should open or close the TOC drawer. */
export function evaluateTocSwipe(sample: SwipeSample, mode: 'open' | 'close'): boolean {
  const { startX, startY, endX, endY, elapsedMs, viewportWidth } = sample;
  if (elapsedMs < 0 || elapsedMs > MAX_SWIPE_DURATION_MS) return false;

  const dx = endX - startX;
  const dy = endY - startY;

  if (mode === 'open') {
    if (isInEdgeExclusionZone(startX, viewportWidth)) return false;
    return dx <= -OPEN_MIN_DISTANCE_PX && Math.abs(dx) >= Math.abs(dy) * OPEN_HORIZONTAL_RATIO;
  }

  if (startX < EDGE_EXCLUSION_PX) return false;
  return dx >= CLOSE_MIN_DISTANCE_PX && Math.abs(dx) >= Math.abs(dy) * CLOSE_HORIZONTAL_RATIO;
}

const INTERACTIVE_OR_EDITABLE_SELECTOR = 'input, textarea, select, [contenteditable="true"]';

/** Ignore touches originating inside inputs or horizontally scrollable blocks. */
export function shouldIgnoreSwipeTarget(target: EventTarget | null): boolean {
  if (typeof Element === 'undefined' || !(target instanceof Element)) return false;
  if (target.closest(INTERACTIVE_OR_EDITABLE_SELECTOR) || target.closest(SCROLLABLE_PROSE_SELECTOR)) {
    return true;
  }

  let current: Element | null = target;
  while (current && current !== document.body) {
    const tag = current.tagName;
    if (tag === 'MAIN' || tag === 'DIALOG') break;
    if (current.scrollWidth > current.clientWidth + 2 && typeof getComputedStyle === 'function') {
      const overflowX = getComputedStyle(current).overflowX;
      if (overflowX === 'auto' || overflowX === 'scroll') return true;
    }
    current = current.parentElement;
  }

  return false;
}

/** Skip swipe triggers while the user has an active non-collapsed text selection. */
export function hasActiveTextSelection(): boolean {
  if (typeof window === 'undefined' || typeof window.getSelection !== 'function') return false;
  const selection = window.getSelection();
  return Boolean(selection && !selection.isCollapsed && selection.toString().length > 0);
}
