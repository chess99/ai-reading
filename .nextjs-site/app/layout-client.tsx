'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { BRAND_NAME } from '@/lib/brand';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import BottomNav from '@/components/BottomNav';
import UpdateNotification from '@/components/UpdateNotification';
import SettingsDialog from '@/components/SettingsDialog';
import { BookTocProvider } from '@/components/BookTocContext';
import { updateNavigationHistory } from '@/lib/navigation-history';
import { hasReadingTarget } from '@/lib/reading-position';
import { applyPreferences, readPreferences, subscribeSystemTheme } from '@/lib/reading-preferences';
import { useReadingPosition } from '@/hooks/use-reading-position';
import { useMediaQuery } from '@/hooks/use-media-query';

interface LayoutClientProps {
  children: React.ReactNode;
}

export default function LayoutClient({ children }: LayoutClientProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [libraryDrawerOpen, setLibraryDrawerOpen] = useState(false);
  const [isTocOpen, setIsTocOpen] = useState(false);
  const isSidebarDocked = useMediaQuery('(min-width: 1280px)');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [detailTitle, setDetailTitle] = useState('');
  const [detailDescription, setDetailDescription] = useState('');
  const isInitialNavigation = useRef(true);
  const mainRef = useRef<HTMLElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const anchorTimerRef = useRef<number | undefined>(undefined);
  const highlightedElRef = useRef<HTMLElement | null>(null);
  const scrollPositionsRef = useRef<Record<string, { top: number; left: number }>>({});
  const router = useRouter();
  const pathname = usePathname();
  const isBookPage = pathname.startsWith('/books/');
  const isTopicPage = pathname.startsWith('/topics/') && pathname !== '/topics' && pathname !== '/topics/';
  const isUtilityPage = ['/search', '/about', '/listen', '/request-book'].includes(pathname.replace(/\/$/, ''));
  const showBackHeader = isBookPage || isTopicPage || isUtilityPage;
  const shareConfig = isBookPage
    ? () => {
        const url = document.querySelector<HTMLMetaElement>('meta[property="og:url"]')?.content;
        const title = document.querySelector<HTMLMetaElement>('meta[property="og:title"]')?.content;
        if (!url || !title || new URL(url).pathname !== pathname) return;

        return {
          title,
          text: document.querySelector<HTMLMetaElement>('meta[property="og:description"]')?.content,
          url,
          shareAsLink: true,
          eventAction: 'share_book',
          eventLabel: mainRef.current?.querySelector('h1')?.textContent?.trim(),
        };
      }
    : isTopicPage
      ? {
          title: detailTitle ? `${detailTitle}：主题阅读路径` : undefined,
          text: detailDescription,
          eventAction: 'share_topic',
          eventLabel: detailTitle,
        }
      : undefined;

  const updateReadingProgress = useCallback(() => {
    const bar = progressRef.current;
    const main = mainRef.current;
    if (!bar || !main) return;
    if (!isBookPage && !isTopicPage) {
      bar.style.transform = 'scaleX(0)';
      return;
    }
    const maxScroll = main.scrollHeight - main.clientHeight;
    const ratio = maxScroll > 0 ? Math.max(0, Math.min(1, main.scrollTop / maxScroll)) : 0;
    bar.style.transform = `scaleX(${ratio})`;
  }, [isBookPage, isTopicPage]);

  const saveCurrentScrollPosition = () => {
    const main = mainRef.current;
    if (!main) return;
    scrollPositionsRef.current[pathname] = { top: main.scrollTop, left: main.scrollLeft };
    updateReadingProgress();
  };

  useLayoutEffect(() => {
    if (isInitialNavigation.current || hasReadingTarget(window.location)) return;
    const savedPosition = scrollPositionsRef.current[pathname] ?? { top: 0, left: 0 };
    mainRef.current?.scrollTo({ top: savedPosition.top, left: savedPosition.left });
    updateReadingProgress();
  }, [pathname, updateReadingProgress]);

  useEffect(() => {
    const frame = requestAnimationFrame(updateReadingProgress);
    return () => cancelAnimationFrame(frame);
  }, [pathname, children, updateReadingProgress]);

  useEffect(() => {
    window.clearTimeout(anchorTimerRef.current);
    if (highlightedElRef.current) {
      highlightedElRef.current.removeAttribute('data-anchor-highlight');
      highlightedElRef.current = null;
    }
    return () => window.clearTimeout(anchorTimerRef.current);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.isComposing || event.defaultPrevented) return;
      const isModK = (event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 'k';
      const isSlash = event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey;
      if (!isModK && !isSlash) return;

      const active = document.activeElement;
      const isTyping = active instanceof HTMLElement && (
        active.tagName === 'INPUT' ||
        active.tagName === 'TEXTAREA' ||
        active.tagName === 'SELECT' ||
        active.isContentEditable
      );
      if (isSlash && isTyping) return;

      const openDialog = document.querySelector<HTMLDialogElement>('dialog.app-dialog[open]');
      const inputSelector = 'input[type="search"], input[aria-label*="搜索"], input[aria-label*="筛选"]';
      const input = (openDialog ?? mainRef.current)?.querySelector<HTMLInputElement>(inputSelector)
        ?? (openDialog ? null : document.querySelector<HTMLInputElement>(inputSelector));
      event.preventDefault();
      if (input) {
        input.focus();
        input.select();
      } else if (!openDialog) {
        router.push('/search');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [router]);

  const handleMainClick = (event: React.MouseEvent<HTMLElement>) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    const target = event.target;
    if (!(target instanceof Element)) return;
    const anchor = target.closest<HTMLAnchorElement>('a[href^="#"]');
    if (!anchor) return;
    const href = anchor.getAttribute('href');
    if (!href || href === '#') return;

    let targetId: string;
    try {
      targetId = decodeURIComponent(href.slice(1));
    } catch {
      return;
    }
    const targetEl = document.getElementById(targetId);
    const main = mainRef.current;
    if (!targetEl || !main) return;

    event.preventDefault();
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior: ScrollBehavior = reduceMotion ? 'auto' : 'smooth';
    const mainRect = main.getBoundingClientRect();

    const readingList = targetEl.closest<HTMLElement>('.topic-reading-list');
    if (readingList && targetEl !== readingList && readingList.scrollHeight > readingList.clientHeight + 2) {
      const listRect = readingList.getBoundingClientRect();
      if (listRect.top < mainRect.top || listRect.top > mainRect.bottom - 80) {
        main.scrollTo({
          top: Math.max(0, main.scrollTop + listRect.top - mainRect.top - 24),
          behavior,
        });
      }
      const itemRect = targetEl.getBoundingClientRect();
      readingList.scrollTo({
        top: Math.max(0, readingList.scrollTop + itemRect.top - listRect.top - 24),
        behavior,
      });
    } else {
      if (readingList && targetEl === readingList && readingList.scrollTop > 0) {
        readingList.scrollTo({ top: 0, behavior });
      }
      const targetRect = targetEl.getBoundingClientRect();
      main.scrollTo({
        top: Math.max(0, main.scrollTop + targetRect.top - mainRect.top - 24),
        behavior,
      });
    }

    window.history.replaceState(window.history.state, '', `#${encodeURIComponent(targetId)}`);

    if (highlightedElRef.current && highlightedElRef.current !== targetEl) {
      highlightedElRef.current.removeAttribute('data-anchor-highlight');
    }
    window.clearTimeout(anchorTimerRef.current);
    targetEl.setAttribute('data-anchor-highlight', 'true');
    highlightedElRef.current = targetEl;
    anchorTimerRef.current = window.setTimeout(() => {
      targetEl.removeAttribute('data-anchor-highlight');
      if (highlightedElRef.current === targetEl) highlightedElRef.current = null;
    }, 1600);
  };

  useReadingPosition(mainRef, pathname, scrollPositionsRef);

  useEffect(() => { setLibraryDrawerOpen(false); }, [pathname, isSidebarDocked]);
  useEffect(() => { setIsTocOpen(false); }, [pathname]);
  useEffect(() => {
    const sync = () => { applyPreferences(readPreferences()); };
    sync();
    const unsubscribe = subscribeSystemTheme(sync);
    window.addEventListener('storage', sync);
    return () => {
      unsubscribe();
      window.removeEventListener('storage', sync);
    };
  }, []);

  const toggleToc = useCallback(() => setIsTocOpen(open => !open), []);
  const bookTocValue = useMemo(() => ({ isTocOpen, setIsTocOpen, toggleToc }), [isTocOpen, toggleToc]);

  useEffect(() => {
    updateNavigationHistory(window.sessionStorage, pathname, {
      isInitialLoad: isInitialNavigation.current,
      referrer: document.referrer,
      origin: window.location.origin,
    });
    isInitialNavigation.current = false;
  }, [pathname]);

  useEffect(() => {
    if (!showBackHeader) {
      setDetailTitle('');
      setDetailDescription('');
      return;
    }

    setDetailTitle(mainRef.current?.querySelector('h1')?.textContent?.trim() ?? '');
    setDetailDescription(document.querySelector<HTMLMetaElement>('meta[property="og:description"]')?.content ?? '');
  }, [showBackHeader, pathname, children]);

  return (
    <div className="app-shell flex flex-col h-screen h-[100dvh] overflow-hidden overscroll-none">
      <Header
        mode={showBackHeader ? 'book' : 'home'}
        bookTitle={detailTitle}
        shareConfig={shareConfig}
        onTocClick={isBookPage ? toggleToc : undefined}
        tocExpanded={isBookPage ? isTocOpen : false}
        onMenuClick={() => isSidebarDocked ? setSidebarOpen(open => !open) : setLibraryDrawerOpen(open => !open)}
        sidebarExpanded={isSidebarDocked ? sidebarOpen : libraryDrawerOpen}
        sidebarControls={isSidebarDocked ? 'library-sidebar' : 'library-drawer'}
        onSettingsClick={() => setSettingsOpen(true)}
        progressRef={progressRef}
      />

      <div className="flex flex-1 overflow-hidden">
        <div className={`w-0 shrink-0 ${sidebarOpen ? 'xl:w-72' : ''}`}>
          <Sidebar
            isOpen={isSidebarDocked ? sidebarOpen : libraryDrawerOpen}
            docked={isSidebarDocked}
            onClose={() => isSidebarDocked ? setSidebarOpen(false) : setLibraryDrawerOpen(false)}
          />
        </div>

        <main
          ref={mainRef}
          onScroll={saveCurrentScrollPosition}
          onClick={handleMainClick}
          data-book-reader={isBookPage || undefined}
          className="reading-workspace min-w-0 flex-1 overflow-auto overflow-x-hidden overscroll-contain pb-[calc(4rem+env(safe-area-inset-bottom))] data-book-reader:pb-[env(safe-area-inset-bottom)] md:pb-0 md:data-book-reader:pb-0"
        >
          <BookTocProvider value={bookTocValue}>
            {children}
          </BookTocProvider>
          <footer data-pagefind-ignore className="mx-4 border-t border-(--color-border) py-5 text-xs text-stone-500 md:mx-8 md:py-6 md:text-sm">
            <div className="page-content-6xl flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                <Link href="/" className="inline-flex min-h-10 items-center font-bold text-stone-900 hover:text-brand">{BRAND_NAME}</Link>
                <span aria-hidden="true" className="text-stone-300">·</span>
                <span>基于完整原书整理与人工校审</span>
              </div>
              <nav aria-label="页脚导航" className="flex flex-wrap items-center gap-x-5 md:gap-x-6">
                <Link href="/topics/" className="py-2.5 transition-colors hover:text-brand md:py-3">主题阅读</Link>
                <Link href="/library/" className="py-2.5 transition-colors hover:text-brand md:py-3">书库</Link>
                <Link href="/about/" className="py-2.5 transition-colors hover:text-brand md:py-3">关于</Link>
                <Link href="/about/#license" className="py-2.5 transition-colors hover:text-brand md:py-3">CC BY 4.0</Link>
              </nav>
            </div>
          </footer>
        </main>
      </div>

      {!isBookPage && <BottomNav />}
      <UpdateNotification />
      <SettingsDialog isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}
