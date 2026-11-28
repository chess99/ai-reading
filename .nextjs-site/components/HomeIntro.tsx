import Link from 'next/link';
import type { BookMeta } from '@/lib/books';
import { BRAND_NAME } from '@/lib/brand';
import { RandomBookButton } from '@/components/SearchBar';

interface HomeIntroProps {
  randomBooks?: Array<Pick<BookMeta, 'slug'>>;
}

export default function HomeIntro({ randomBooks = [] }: HomeIntroProps) {
  return (
    <header className="page-heading">
      <div className="min-w-0">
        <p className="text-2xl font-black tracking-tight leading-tight text-stone-950 md:hidden">
          {BRAND_NAME}
        </p>
        <h1 className="mt-1.5 text-sm leading-6 text-stone-600 md:mt-0 md:text-3xl md:font-black md:tracking-tight md:leading-tight md:text-stone-950">
          书籍解读与主题阅读
        </h1>
        <p className="hidden page-description md:block">
          用于选书、复盘与主题学习
        </p>
      </div>

      <Link
        href="/about"
        prefetch={false}
        data-home-module="about"
        data-home-item-slug="about"
        className="inline-flex min-h-11 shrink-0 items-center text-sm text-stone-600 hover:text-brand md:hidden"
        aria-label="关于晨笙阅读"
      >
        关于
      </Link>

      {randomBooks.length > 0 && (
        <div className="hidden shrink-0 md:block">
          <RandomBookButton books={randomBooks} />
        </div>
      )}
    </header>
  );
}
