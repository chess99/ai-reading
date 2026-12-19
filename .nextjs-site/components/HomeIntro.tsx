import type { BookMeta } from '@/lib/books';
import { BRAND_NAME } from '@/lib/brand';
import { RandomBookButton } from '@/components/SearchBar';

interface HomeIntroProps {
  bookCount: number;
  topicCount: number;
  randomBooks?: Array<Pick<BookMeta, 'slug'>>;
}

export default function HomeIntro({ bookCount, topicCount, randomBooks = [] }: HomeIntroProps) {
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
          收录 {bookCount} 本全书解读与 {topicCount} 条主题路径——选书前看脉络，读完后做复盘，按问题跨书对照。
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
