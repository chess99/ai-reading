'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import TableOfContents from '@/components/TableOfContents';
import BookLayout from '@/components/BookLayout';
import { ChevronRightIcon } from '@/components/Icons';
import { trackShelfStep } from '@/lib/analytics';
import ShareButton from '@/components/ShareButton';
import { shelfHref } from '@/lib/library-shelves';
import SearchHighlights from '@/components/SearchHighlights';
import { useBookToc } from '@/components/BookTocContext';
import { saveToHistory } from '@/lib/reading-state';

interface BookPageClientProps {
  children: React.ReactNode;
  bookSlug: string;
  bookTitle: string;
  bookAuthor: string;
  bookTags: string[];
  categoryPath: string[];
  shelfCount: number;
  bookShareTitle: string;
  bookShareDescription: string;
  pageUrl: string;
  wereadUrl?: string | null;
  relatedTopicCount?: number;
  relatedTopics?: React.ReactNode;
}

export default function BookPageClient({ children, bookSlug, bookTitle, bookAuthor, bookTags, categoryPath, shelfCount, bookShareTitle, bookShareDescription, pageUrl, wereadUrl, relatedTopicCount = 0, relatedTopics }: BookPageClientProps) {
  const [localTocOpen, setLocalTocOpen] = useState(false);
  const shelfLinkRef = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const link = shelfLinkRef.current;
    if (!link || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.intersectionRatio >= 0.5)) {
        trackShelfStep('book_shelf_impression', bookSlug, relatedTopicCount > 0);
        observer.disconnect();
      }
    }, { threshold: 0.5 });
    observer.observe(link);
    return () => observer.disconnect();
  }, [bookSlug, relatedTopicCount]);
  const tocContext = useBookToc();
  const isTocOpen = tocContext ? tocContext.isTocOpen : localTocOpen;
  const setIsTocOpen = tocContext ? tocContext.setIsTocOpen : setLocalTocOpen;

  useEffect(() => {
    saveToHistory({
      bookSlug,
      bookTitle,
      bookAuthor,
      timestamp: Date.now(),
    });
  }, [bookSlug, bookTitle, bookAuthor]);

  return (
    <BookLayout onTocToggle={() => setIsTocOpen(!isTocOpen)} isTocOpen={isTocOpen}>
      <SearchHighlights />
      <div className="reader-layout">
        {/* Main content */}
        <div className="reader-main min-w-0">
          <article data-pagefind-body className="reader-card surface-card">
            <div className="mb-8 border-b border-stone-200 pb-6">
              {categoryPath.length > 0 && (
                <nav data-pagefind-ignore aria-label="所属书架" className="mb-3 flex flex-wrap items-center gap-1.5 text-xs font-bold text-brand">
                  {categoryPath.map((category, index) => (
                    <span key={category} className="inline-flex items-center gap-1.5">
                      {index > 0 && <span aria-hidden="true" className="text-stone-300">/</span>}
                      <Link href={shelfHref(categoryPath.slice(0, index + 1).join('/'))} prefetch={false} className="hover:underline">
                        {category}
                      </Link>
                    </span>
                  ))}
                </nav>
              )}
              <div className="flex items-start justify-between gap-4">
                <h1 data-pagefind-meta="title" data-pagefind-weight="5" className="page-title break-words">{bookTitle}</h1>
                <span data-pagefind-ignore className="hidden shrink-0 md:inline-flex">
                  <ShareButton
                    shareConfig={{
                      title: bookShareTitle,
                      text: bookShareDescription,
                      url: pageUrl,
                      includeTitleInText: true,
                      eventAction: 'share_book',
                      eventLabel: bookTitle,
                    }}
                    className="inline-flex h-10 items-center gap-2 rounded-lg border border-(--color-border) px-3 text-sm font-semibold text-stone-700 transition-colors hover:border-brand/40 hover:text-brand"
                    iconClassName="h-4 w-4"
                    showLabel
                  />
                </span>
              </div>
              <p className="text-sm md:text-base text-stone-500 mt-3">{bookAuthor}</p>
              {(wereadUrl || relatedTopicCount > 0) && (
                <div data-pagefind-ignore className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
                  {wereadUrl && (
                    <a
                      href={wereadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center rounded-md bg-(--color-cta-bg) px-4 text-sm font-bold text-(--color-cta-text) transition-colors hover:bg-brand hover:text-white focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2"
                    >
                      微信读书看原书 ↗
                    </a>
                  )}
                  {relatedTopicCount > 0 && (
                    <Link href="#book-related-topics" prefetch={false}
                      className="inline-flex min-h-11 items-center rounded text-sm font-semibold text-brand underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
                      主题阅读 · {relatedTopicCount} ↓
                    </Link>
                  )}
                </div>
              )}
            </div>

            <div data-search-content className="markdown-content">
              {children}
            </div>

            <div data-pagefind-ignore>{relatedTopics}</div>

            {/* Tag chips */}
            {bookTags.length > 0 && (
              <div data-pagefind-ignore className="flex flex-wrap gap-2 mt-8 pt-6 border-t border-stone-100">
                {bookTags.map(tag => (
                  <Link
                    key={tag}
                    href={`/search?q=${encodeURIComponent(tag)}&tab=books`}
                    prefetch={false}
                    className="chip-brand hover:bg-brand hover:text-(--color-cta-text) transition-colors cursor-pointer text-sm"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            )}
            {categoryPath.length > 0 && (
              <div data-pagefind-ignore className="mt-8 border-t border-stone-200 pt-6">
                <Link
                  ref={shelfLinkRef}
                  href={shelfHref(categoryPath.join('/'))}
                  prefetch={false}
                  onClick={() => trackShelfStep('book_shelf_open', bookSlug, relatedTopicCount > 0)}
                  className="group flex items-center justify-between gap-4 rounded-xl border border-(--color-border) bg-(--color-surface-muted)/45 px-4 py-3.5 transition-colors hover:border-brand/40 hover:bg-(--color-surface-muted)/80"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-stone-500">
                      同书架延伸 · {categoryPath.join(' / ')}
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-stone-900 group-hover:text-brand transition-colors">
                      浏览「{categoryPath[categoryPath.length - 1]}」书架的全部 {shelfCount} 本书
                    </p>
                  </div>
                  <ChevronRightIcon className="h-5 w-5 shrink-0 text-stone-400 group-hover:text-brand group-hover:translate-x-0.5 transition-all" />
                </Link>
              </div>
            )}
          </article>
        </div>

        <TableOfContents contentKey={bookSlug} isOpen={isTocOpen} onOpen={() => setIsTocOpen(true)} onClose={() => setIsTocOpen(false)} />
      </div>
    </BookLayout>
  );
}
