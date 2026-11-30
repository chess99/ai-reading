'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import PageHeading from '@/components/PageHeading';
import BookTree from '@/components/BookTree';
import FulltextSearchLink from '@/components/FulltextSearchLink';
import { trackShelfStep } from '@/lib/analytics';
import { SearchIcon } from '@/components/Icons';
import { useMediaQuery } from '@/hooks/use-media-query';
import type { BookTreeNode } from '@/lib/books';
import { indexShelves, shelfHref } from '@/lib/library-shelves';

interface LibraryClientProps {
  bookTree: BookTreeNode[];
  bookCount: number;
}

export default function LibraryClient({ bookTree, bookCount }: LibraryClientProps) {
  const wide = useMediaQuery('(min-width: 1024px)');
  const params = useSearchParams();
  const { books, shelves } = useMemo(() => indexShelves(bookTree), [bookTree]);
  const requested = params.get('category') ?? '';
  const selected = shelves.has(requested) ? requested : '';
  const current = selected || bookTree[0]?.path || '';
  const [composing, setComposing] = useState(false);
  const [keyword, setKeyword] = useState('');
  const query = keyword.trim().toLowerCase();
  const visible = query ? books.filter(book => book.name.toLowerCase().includes(query)) : shelves.get(current) ?? [];

  function shelfLink(node: BookTreeNode) {
    const active = node.path === current && !query;
    return (
      <Link href={shelfHref(node.path)} prefetch={false} replace scroll={false}
        onNavigate={event => {
          event.preventDefault();
          setKeyword('');
          window.history.replaceState(window.history.state, '', shelfHref(node.path));
        }}
        aria-current={active ? 'page' : undefined}
        className={`flex min-h-10 items-center justify-between gap-2 rounded-md px-3 text-sm hover:bg-stone-100 ${active ? 'bg-brand/10 font-bold text-brand' : 'text-stone-700'}`}>
        {node.name}<span className="text-xs tabular-nums text-stone-500">{shelves.get(node.path)?.length}</span>
      </Link>
    );
  }

  return (
    <div className="page-container">
      <div className="page-content-6xl">
        <PageHeading title="书库" description={`${bookCount} 本书籍解读，按分类浏览`} />
        {wide ? (
          <div className="grid grid-cols-[14rem_minmax(0,1fr)] items-start gap-10">
            <nav aria-label="分类书架" className="space-y-1 border-r border-stone-200 pr-4">
              {bookTree.map(group => (
                <div key={group.path}>
                  {shelfLink(group)}
                  {(current === group.path || current.startsWith(group.path + '/')) && (
                    <ul className="ml-3 border-l border-stone-200 pl-2">
                      {group.children?.filter(node => node.type === 'category').map(node => <li key={node.path}>{shelfLink(node)}</li>)}
                    </ul>
                  )}
                </div>
              ))}
            </nav>
            <section aria-label="书架书目">
              <label className="relative block">
                <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-500" />
                <input type="search" aria-label="筛选书库" placeholder="在全库搜索书名或作者" className="input-brand"
                  onCompositionStart={() => setComposing(true)} onCompositionEnd={() => setComposing(false)}
                  value={keyword} onChange={event => setKeyword(event.target.value)} />
              </label>
              <h2 className="mb-2 mt-5 flex items-baseline gap-2 font-bold text-stone-900">
                {query ? '全库搜索结果' : current.split('/').join(' · ')}
                <span className="text-sm font-normal text-stone-500">{visible.length} 本</span>
              </h2>
              <ul className="divide-y divide-stone-200">
                {visible.map(book => {
                  const [author, ...title] = book.name.split(' - ');
                  return <li key={book.path}>
                    <Link href={book.path} prefetch={false}
                      onClick={() => trackShelfStep('shelf_book_open', book.path.split('/')[2])}
                      className="flex min-h-12 items-baseline justify-between gap-5 py-3 text-stone-900 hover:text-brand">
                      <span className="min-w-0 break-words font-semibold">{title.join(' - ') || book.name}</span>
                      <span className="max-w-2/5 text-right text-sm text-stone-500">{author}</span>
                    </Link>
                  </li>;
                })}
              </ul>
              <FulltextSearchLink keyword={keyword} scope="library" composing={composing}
                count={visible.length} />
            </section>
          </div>
        ) : (
          <div className="library-shelves">
            <BookTree bookTree={bookTree} showFilterInput selectedShelf={selected} />
          </div>
        )}
      </div>
    </div>
  );
}
