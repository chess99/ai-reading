'use client';

import { TocIcon } from '@/components/Icons';

interface BookLayoutProps {
  children: React.ReactNode;
  onTocToggle: () => void;
  isTocOpen: boolean;
}

export default function BookLayout({ children, onTocToggle, isTocOpen }: BookLayoutProps) {
  return (
    <>
      <div className="reader-toc-trigger">
        <button
          onClick={onTocToggle}
          className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-(--color-border) bg-(--color-surface)/95 px-3.5 text-sm font-semibold text-stone-800 shadow-md backdrop-blur-sm transition-colors hover:border-brand/50 hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          aria-label="打开目录"
          aria-expanded={isTocOpen}
          aria-controls="book-toc-drawer"
        >
          <TocIcon className="w-4 h-4 text-stone-700" />
          <span>目录</span>
        </button>
      </div>
      {children}
    </>
  );
}
