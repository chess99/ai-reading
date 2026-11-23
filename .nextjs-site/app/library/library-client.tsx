'use client';

import PageHeading from '@/components/PageHeading';
import BookTree from '@/components/BookTree';
import { BookTreeNode, BookMeta } from '@/lib/books';

interface LibraryClientProps {
  bookTree: BookTreeNode[];
  bookCount?: number;
  allBooks?: BookMeta[];
}

export default function LibraryClient({ bookTree, bookCount, allBooks }: LibraryClientProps) {
  const count = bookCount ?? allBooks?.length ?? 0;
  return (
    <div className="page-container">
      <div className="page-content-6xl">
        <PageHeading title="书库" description={`${count} 本书籍解读，按分类浏览`} />
        <div className="library-shelves max-w-3xl">
          <BookTree bookTree={bookTree} allBooks={allBooks} showFilterInput />
        </div>
      </div>
    </div>
  );
}
