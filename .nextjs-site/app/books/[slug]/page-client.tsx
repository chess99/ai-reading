'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import TableOfContents from '@/components/TableOfContents';
import BookLayout from '@/components/BookLayout';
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
  wereadUrl?: string | null;
  relatedTopicCount?: number;
  relatedTopics?: React.ReactNode;
}

export default function BookPageClient({ children, bookSlug, bookTitle, bookAuthor, bookTags, categoryPath, shelfCount, wereadUrl, relatedTopicCount = 0, relatedTopics }: BookPageClientProps) {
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
              <nav data-pagefind-ignore aria-label="所属书架" className="mb-2 flex flex-wrap items-center gap-2 text-sm text-stone-600">
                {categoryPath.map((category, index) => (
                  <span key={category} className="inline-flex items-center gap-2">
                    {index > 0 && <span aria-hidden="true">·</span>}
                    <Link href={shelfHref(categoryPath.slice(0, index + 1).join('/'))} className="hover:text-brand hover:underline">{category}</Link>
                  </span>
                ))}
              </nav>
              <div className="flex items-start justify-between gap-4">
                <h1 data-pagefind-meta="title" data-pagefind-weight="5" className="page-title break-words">{bookTitle}</h1>
                <span data-pagefind-ignore className="hidden shrink-0 md:inline-flex">
                  <ShareButton shareConfig={{ title: bookTitle, eventAction: 'share_book', eventLabel: bookTitle }} showLabel
                    className="inline-flex min-h-11 items-center gap-2 rounded-md px-2 text-sm text-stone-600 hover:text-brand" />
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
                      className="inline-flex min-h-10 items-center rounded-md bg-stone-950 px-4 text-sm font-bold text-white transition-colors hover:bg-brand focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2"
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
                    className="chip-brand hover:bg-brand hover:text-white transition-colors cursor-pointer text-sm"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            )}
            <Link ref={shelfLinkRef} data-pagefind-ignore href={shelfHref(categoryPath.join('/'))}
              onClick={() => trackShelfStep('book_shelf_open', bookSlug, relatedTopicCount > 0)}
              className="mt-5 inline-flex min-h-11 items-center text-sm font-semibold text-brand hover:underline">
              浏览「{categoryPath[categoryPath.length - 1]}」书架的全部 {shelfCount} 本书 →
            </Link>
          </article>
        </div>

        <TableOfContents contentKey={bookSlug} isOpen={isTocOpen} onClose={() => setIsTocOpen(false)} />
      </div>
    </BookLayout>
  );
}
