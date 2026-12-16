'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import PageHeading from '@/components/PageHeading';
import BookTree from '@/components/BookTree';
import FulltextSearchLink from '@/components/FulltextSearchLink';
import { trackShelfStep } from '@/lib/analytics';
import { ChevronRightIcon, CloseIcon, GridIcon, ListIcon, SearchIcon } from '@/components/Icons';
import { useMediaQuery } from '@/hooks/use-media-query';
import type { BookTreeNode } from '@/lib/books';
import { indexShelves, shelfHref } from '@/lib/library-shelves';

interface LibraryClientProps {
  bookTree: BookTreeNode[];
  bookCount: number;
}

type LibraryViewMode = 'list' | 'grid';
const LIBRARY_VIEW_STORAGE_KEY = 'ai-reading:library-view';

export default function LibraryClient({ bookTree, bookCount }: LibraryClientProps) {
  const wide = useMediaQuery('(min-width: 1024px)');
  const router = useRouter();
  const { books, shelves, bookShelfNames } = useMemo(() => indexShelves(bookTree), [bookTree]);
  const [selectedCategory, setSelectedCategory] = useState('');
  useEffect(() => {
    const category = new URLSearchParams(window.location.search).get('category');
    if (category && shelves.has(category)) router.replace(shelfHref(category));
  }, [router, shelves]);
  const current = selectedCategory || bookTree[0]?.path || '';
  const [composing, setComposing] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [viewMode, setViewMode] = useState<LibraryViewMode>('list');
  useEffect(() => {
    try {
      if (localStorage.getItem(LIBRARY_VIEW_STORAGE_KEY) === 'grid') {
        setViewMode('grid');
      }
    } catch {}
  }, []);

  function changeViewMode(next: LibraryViewMode) {
    setViewMode(next);
    try {
      localStorage.setItem(LIBRARY_VIEW_STORAGE_KEY, next);
    } catch {}
  }

  const query = keyword.trim().toLowerCase();
  const visible = useMemo(
    () => (query ? books.filter(book => book.name.toLowerCase().includes(query)) : shelves.get(current) ?? []),
    [query, books, shelves, current]
  );
  const showShelfChip = Boolean(query) || !current.includes('/');

  function selectShelf(path: string) {
    setKeyword('');
    setSelectedCategory(path);
    const main = document.querySelector<HTMLElement>('main.overflow-auto');
    if (main && main.scrollTop > 120) {
      main.scrollTo({ top: 0, behavior: 'auto' });
    }
  }

  function shelfLink(node: BookTreeNode) {
    const active = node.path === current && !query;
    return (
      <div className="flex items-center gap-1">
        <button type="button" onClick={() => selectShelf(node.path)} aria-pressed={active}
          className={`flex min-h-10 min-w-0 flex-1 items-center justify-between gap-2 rounded-md px-3 text-sm transition-colors hover:bg-stone-100 ${active ? 'bg-brand/10 font-bold text-brand' : 'text-stone-700'}`}>
          <span className="truncate">{node.name}</span>
          <span className="text-xs tabular-nums text-stone-500">{shelves.get(node.path)?.length}</span>
        </button>
        <Link href={shelfHref(node.path)} aria-label={`浏览${node.name}书架`} prefetch={false}
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-md text-stone-500 hover:bg-stone-100 hover:text-brand">
          <ChevronRightIcon className="size-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-content-6xl">
        <PageHeading title="书库" description={`${bookCount} 本书籍解读，按分类浏览`} />
        {wide ? (
          <div className="grid grid-cols-[14rem_minmax(0,1fr)] items-start gap-10">
            <nav aria-label="分类书架" className="sticky top-6 max-h-[calc(100dvh-7.5rem)] overflow-y-auto overscroll-contain space-y-1 border-r border-stone-200/80 pr-4">
              {bookTree.map(group => (
                <div key={group.path}>
                  {shelfLink(group)}
                  {(current === group.path || current.startsWith(group.path + '/')) && (
                    <ul className="ml-3 mt-0.5 space-y-0.5 border-l border-stone-200 pl-2">
                      {group.children?.filter(node => node.type === 'category').map(node => <li key={node.path}>{shelfLink(node)}</li>)}
                    </ul>
                  )}
                </div>
              ))}
            </nav>
            <section aria-label="书架书目">
              <div className="relative">
                <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-500" />
                <input type="search" aria-label="筛选书库" placeholder="在全库搜索书名或作者"
                  className="input-brand pe-11 [&::-webkit-search-cancel-button]:hidden"
                  onCompositionStart={() => setComposing(true)} onCompositionEnd={() => setComposing(false)}
                  value={keyword} onChange={event => setKeyword(event.target.value)} />
                {keyword && (
                  <button
                    type="button"
                    onClick={() => setKeyword('')}
                    className="touch-icon absolute right-0 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                    aria-label="清除筛选"
                  >
                    <CloseIcon className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="mb-3 mt-5 flex flex-wrap items-center justify-between gap-3">
                <h2 className="flex items-baseline gap-2 font-bold text-stone-900">
                  {query ? '全库搜索结果' : current.split('/').join(' · ')}
                  <span className="text-sm font-normal text-stone-500">{visible.length} 本</span>
                </h2>
                <div
                  role="group"
                  aria-label="切换书目视图"
                  className="inline-flex items-center rounded-lg border border-(--color-border) bg-(--color-field) p-0.5"
                >
                  <button
                    type="button"
                    onClick={() => changeViewMode('list')}
                    aria-pressed={viewMode === 'list'}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold transition-colors ${
                      viewMode === 'list'
                        ? 'bg-(--color-surface) text-brand shadow-xs'
                        : 'text-stone-500 hover:text-stone-900'
                    }`}
                  >
                    <ListIcon className="h-3.5 w-3.5" />
                    <span>列表</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => changeViewMode('grid')}
                    aria-pressed={viewMode === 'grid'}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold transition-colors ${
                      viewMode === 'grid'
                        ? 'bg-(--color-surface) text-brand shadow-xs'
                        : 'text-stone-500 hover:text-stone-900'
                    }`}
                  >
                    <GridIcon className="h-3.5 w-3.5" />
                    <span>卡片</span>
                  </button>
                </div>
              </div>
              {visible.length > 0 ? (
                <>
                  {viewMode === 'grid' ? (
                    <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
                      {visible.map(book => {
                        const [author, ...title] = book.name.split(' - ');
                        const shelfName = bookShelfNames.get(book.path);
                        return (
                          <Link
                            key={book.path}
                            href={book.path}
                            prefetch={false}
                            onClick={() => trackShelfStep('shelf_book_open', book.path.split('/')[2])}
                            className="surface-card surface-card-hover group flex min-h-[124px] flex-col items-start gap-2 p-4"
                          >
                            <div className="h-1 w-8 flex-none rounded-full bg-brand/75" />
                            <h3 className="min-w-0 max-w-full line-clamp-2 text-[15px] font-bold leading-snug text-stone-950 transition-colors group-hover:text-brand">
                              {title.join(' - ') || book.name}
                            </h3>
                            <p className="min-w-0 max-w-full truncate text-xs text-stone-500">
                              {author}
                            </p>
                            {showShelfChip && shelfName && (
                              <span className="chip-muted mt-auto max-w-full self-start truncate !px-2 !py-0.5 !text-[11px]">
                                {shelfName}
                              </span>
                            )}
                          </Link>
                        );
                      })}
                    </div>
                  ) : (
                    <ul className="divide-y divide-stone-200/80">
                      {visible.map(book => {
                        const [author, ...title] = book.name.split(' - ');
                        return <li key={book.path}>
                          <Link href={book.path} prefetch={false}
                            onClick={() => trackShelfStep('shelf_book_open', book.path.split('/')[2])}
                            className="flex min-h-12 items-center justify-between gap-5 -mx-3 rounded-lg px-3 py-2.5 text-stone-900 transition-colors hover:bg-brand/5 hover:text-brand">
                            <span className="min-w-0 truncate font-semibold">{title.join(' - ') || book.name}</span>
                            <span className="shrink-0 max-w-[42%] truncate text-right text-sm text-stone-500">{author}</span>
                          </Link>
                        </li>;
                      })}
                    </ul>
                  )}
                  {query && (
                    <div className="mt-4 border-t border-stone-200/70 pt-3">
                      <FulltextSearchLink keyword={keyword} scope="library" composing={composing} count={visible.length} />
                    </div>
                  )}
                </>
              ) : (
                <div className="py-12 text-center">
                  <p className="text-base font-semibold text-stone-700">没有找到匹配的书籍</p>
                  <p className="mt-1.5 text-sm text-stone-500">试试其他关键词，或在全库正文中继续查找。</p>
                  <div className="mt-4 flex flex-col items-center gap-2">
                    <FulltextSearchLink keyword={keyword} scope="library" composing={composing} count={0} />
                    <button type="button" onClick={() => setKeyword('')} className="btn-outline-brand mt-2">清空筛选</button>
                  </div>
                </div>
              )}
            </section>
          </div>
        ) : (
          <div className="library-shelves">
            <BookTree bookTree={bookTree} showFilterInput />
          </div>
        )}
      </div>
    </div>
  );
}
