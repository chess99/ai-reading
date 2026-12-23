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
        <h1 className="text-2xl leading-tight font-black tracking-tight text-stone-950 md:text-3xl">
          {BRAND_NAME}{' '}
          <span className="ml-1 inline-block text-sm font-medium tracking-normal text-stone-500 md:text-base">
            书籍解读与主题阅读
          </span>
        </h1>
        <p className="page-description">
          快速了解一本书的核心观点，或围绕一个问题对照几本书的不同看法。
        </p>
      </div>

      {randomBooks.length > 0 && (
        <div className="hidden shrink-0 md:block">
          <RandomBookButton books={randomBooks} />
        </div>
      )}
    </header>
  );
}
