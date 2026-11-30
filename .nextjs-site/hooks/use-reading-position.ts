'use client';

import { useLayoutEffect, type RefObject } from 'react';
import { captureReadingPosition, restoreReadingPosition, takeReloadPosition, hasReadingTarget, selectReadingPosition } from '@/lib/reading-position';
import { getReadingHistory, markBookAsRead, saveBookPosition } from '@/lib/reading-state';

export function useReadingPosition(mainRef: RefObject<HTMLElement | null>, pathname: string,
  sessionPositions: RefObject<Record<string, { top: number; left: number }>>) {
  useLayoutEffect(() => {
    const main = mainRef.current;
    if (!main) return;
    const slug = pathname.match(/^\/books\/([^/]+)\/?$/)?.[1];
    const persistent = slug ? getReadingHistory().find(book => book.bookSlug === slug)?.position : undefined;
    const saved = selectReadingPosition(hasReadingTarget(window.location), takeReloadPosition(pathname),
      Boolean(sessionPositions.current[pathname]), persistent);
    if (saved) {
      main.dataset.readingPositionRestored = 'true';
      restoreReadingPosition(main, saved);
    }
    let anchor = captureReadingPosition(main);
    let width = main.clientWidth;
    let height = main.clientHeight;
    let contentHeight = main.scrollHeight;
    let restoring = false;
    let scrollTimer = 0;
    let frame = 0;
    let settleFrame = 0;

    let wasBelowTop = main.scrollTop > 80;
    let userInteracted = false;
    let pendingFlush = false;
    const markInteraction = () => { userInteracted = true; };
    const remember = () => {
      pendingFlush = false;
      anchor = captureReadingPosition(main);
      if (slug) {
        saveBookPosition(slug, anchor, wasBelowTop && userInteracted);
        if (userInteracted) {
          const maxScroll = Math.max(0, main.scrollHeight - main.clientHeight);
          const ratio = maxScroll > 0 ? main.scrollTop / maxScroll : 0;
          if (main.scrollTop >= 600 || (maxScroll > 0 && ratio >= 0.3)) {
            markBookAsRead(slug);
          }
        }
      }
      wasBelowTop = main.scrollTop > 80;
    };
    const flushBeforeNavigate = (event: MouseEvent) => {
      if (!pendingFlush || !(event.target instanceof Element)) return;
      if (event.target.closest('a[href]')) remember();
    };
    const onVisibilityChange = () => {
      if (document.hidden && pendingFlush) remember();
    };
    const capture = () => {
      // 重排引发的 scroll 事件可能早于 ResizeObserver，不能用新布局覆盖旧锚点。
      if (restoring || width !== main.clientWidth || height !== main.clientHeight || contentHeight !== main.scrollHeight) return;
      pendingFlush = true;
      window.clearTimeout(scrollTimer);
      cancelAnimationFrame(frame);
      scrollTimer = window.setTimeout(() => {
        frame = requestAnimationFrame(remember);
      }, 120);
    };
    const observer = new ResizeObserver(() => {
      if (width === main.clientWidth && height === main.clientHeight && contentHeight === main.scrollHeight) return;
      window.clearTimeout(scrollTimer);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(settleFrame);
      width = main.clientWidth;
      height = main.clientHeight;
      contentHeight = main.scrollHeight;
      restoring = true;
      restoreReadingPosition(main, anchor);
      settleFrame = requestAnimationFrame(() => {
        restoring = false;
        anchor = captureReadingPosition(main);
      });
    });
    observer.observe(main);
    if (main.firstElementChild) observer.observe(main.firstElementChild);
    const interactionEvents = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    interactionEvents.forEach(type => window.addEventListener(type, markInteraction, { passive: true }));
    document.addEventListener('click', flushBeforeNavigate, true);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', remember);
    main.addEventListener('scroll', capture, { passive: true });
    return () => {
      delete main.dataset.readingPositionRestored;
      observer.disconnect();
      interactionEvents.forEach(type => window.removeEventListener(type, markInteraction));
      document.removeEventListener('click', flushBeforeNavigate, true);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', remember);
      main.removeEventListener('scroll', capture);
      window.clearTimeout(scrollTimer);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(settleFrame);
    };
  }, [mainRef, pathname, sessionPositions]);
}
