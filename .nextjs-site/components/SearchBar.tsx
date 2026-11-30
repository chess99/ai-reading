"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookMeta } from "@/lib/books";
import { SearchIcon, ShuffleIcon } from "@/components/Icons";
import { trackHomeModuleClick, useHomeModuleImpression } from "@/components/HomeModuleAnalytics";

export interface RandomBookButtonProps {
  books: Array<Pick<BookMeta, "slug">>;
  onRandomBook?: () => void;
  className?: string;
}

export function RandomBookButton({ books, onRandomBook, className = "" }: RandomBookButtonProps) {
  const router = useRouter();
  const randomButtonRef = useHomeModuleImpression<HTMLButtonElement>('random');

  const handleRandomBook = () => {
    if (onRandomBook) {
      trackHomeModuleClick('random');
      onRandomBook();
      return;
    }
    if (books.length === 0) return;
    const randomBook = books[Math.floor(Math.random() * books.length)];
    trackHomeModuleClick('random', { itemSlug: randomBook.slug });
    router.push(`/books/${randomBook.slug}`);
  };

  return (
    <button
      ref={randomButtonRef}
      onClick={handleRandomBook}
      data-home-analytics-direct="true"
      data-home-module="random"
      className={`flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-(--color-card-border) bg-(--color-surface) px-3.5 text-sm font-semibold text-stone-800 transition-colors hover:border-brand/40 hover:bg-(--color-surface-muted) hover:text-brand ${className}`.trim()}
      title="随机一本书"
    >
      <ShuffleIcon className="w-5 h-5" />
      <span>随机一本</span>
    </button>
  );
}

interface SearchBarProps {
  books: Array<Pick<BookMeta, "slug">>;
  onRandomBook?: () => void;
}

export default function SearchBar({ books, onRandomBook }: SearchBarProps) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
      <Link
        href="/search"
        className="flex min-h-11 min-w-0 items-center gap-2.5 rounded-lg border border-(--color-card-border) bg-(--color-field) px-3.5 text-left text-stone-600 transition-colors hover:border-brand/35 hover:bg-(--color-field-hover)"
        aria-label="打开搜索"
      >
        <span className="shrink-0">
          <SearchIcon className="w-5 h-5" />
        </span>
        <span className="truncate text-sm">
          搜索书名、作者或内容
        </span>
      </Link>

      <RandomBookButton books={books} onRandomBook={onRandomBook} />
    </div>
  );
}
