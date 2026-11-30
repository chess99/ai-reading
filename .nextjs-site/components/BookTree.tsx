'use client';

import { trackShelfStep } from '@/lib/analytics';
import FulltextSearchLink from '@/components/FulltextSearchLink';

import { useState, useMemo, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookTreeNode, BookMeta } from '@/lib/books';
import { BookIcon, ChevronRightIcon, CloseIcon, SearchIcon } from '@/components/Icons';

interface BookTreeProps {
  bookTree: BookTreeNode[];
  allBooks?: BookMeta[];
  onBookClick?: () => void;
  showFilterInput?: boolean;
  selectedShelf?: string;
  scope?: 'library' | 'sidebar';
}

const emptyBooks: BookMeta[] = [];
let rememberedExpandedCategories = new Set<string>();
let rememberedFilterKeyword = '';

function findCategoryPathsInTree(
  nodes: BookTreeNode[],
  targetPath: string,
  ancestors: string[] = [],
  parentPath = '',
): string[] | null {
  for (const node of nodes) {
    if (node.type === 'book') {
      if (node.path.replace(/\/$/, '') === targetPath) {
        return ancestors;
      }
    } else {
      const currentPath = parentPath ? `${parentPath}/${node.name}` : node.name;
      const nextAncestors = [...ancestors, currentPath];
      if (node.children) {
        const found = findCategoryPathsInTree(node.children, targetPath, nextAncestors, currentPath);
        if (found) return found;
      }
    }
  }
  return null;
}

export default function BookTree({ bookTree, allBooks = emptyBooks, onBookClick, showFilterInput = false, selectedShelf, scope = 'library' }: BookTreeProps) {
  const pathname = usePathname();
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(() => new Set(rememberedExpandedCategories));
  const [composing, setComposing] = useState(false);
  const [filterKeyword, setFilterKeyword] = useState(() => rememberedFilterKeyword);
  const listRef = useRef<HTMLDivElement>(null);
  const metadataBySlug = useMemo(() => new Map(allBooks.map(book => [book.slug, book])), [allBooks]);

  useEffect(() => {
    rememberedFilterKeyword = filterKeyword;
  }, [filterKeyword]);

  useEffect(() => {
    if (!filterKeyword.trim()) {
      rememberedExpandedCategories = new Set(expandedCategories);
    }
  }, [expandedCategories, filterKeyword]);

  const filteredTree = useMemo(() => {
    if (!filterKeyword.trim()) return bookTree;
    const kw = filterKeyword.trim().toLowerCase();

    function filterNodes(nodes: BookTreeNode[]): BookTreeNode[] {
      return nodes
        .map(node => {
          if (node.type === 'book') {
            const metadata = node.book ?? metadataBySlug.get(node.path?.replace(/^\/books\//, '').replace(/\/$/, '') ?? '');
            const matches =
              node.name.toLowerCase().includes(kw) ||
              metadata?.title.toLowerCase().includes(kw) ||
              metadata?.author.toLowerCase().includes(kw);
            return matches ? node : null;
          }
          const filteredChildren = filterNodes(node.children ?? []);
          if (filteredChildren.length === 0) return null;
          return { ...node, children: filteredChildren };
        })
        .filter((n): n is BookTreeNode => n !== null);
    }

    return filterNodes(bookTree);
  }, [bookTree, filterKeyword, metadataBySlug]);

  const bookCounts = useMemo(() => {
    const counts = new Map<string, number>();
    function countBooks(nodes: BookTreeNode[], prefix = ''): number {
      let total = 0;
      for (const node of nodes) {
        if (node.type === 'book') {
          total += 1;
        } else {
          const currentPath = prefix ? `${prefix}/${node.name}` : node.name;
          const childTotal = countBooks(node.children ?? [], currentPath);
          counts.set(currentPath, childTotal);
          total += childTotal;
        }
      }
      return total;
    }
    countBooks(filteredTree);
    return counts;
  }, [filteredTree]);

  useEffect(() => {
    if (!filterKeyword.trim()) return;
    const paths: string[] = [];
    function collectPaths(nodes: BookTreeNode[], prefix = '') {
      nodes.forEach(n => {
        if (n.type === 'category') {
          const p = prefix ? `${prefix}/${n.name}` : n.name;
          paths.push(p);
          collectPaths(n.children ?? [], p);
        }
      });
    }
    collectPaths(filteredTree);
    setExpandedCategories(new Set(paths));
  }, [filteredTree, filterKeyword]);

  const getAllCategoryPaths = (nodes: BookTreeNode[], prefix = ''): string[] => {
    const paths: string[] = [];
    nodes.forEach(node => {
      if (node.type === 'category') {
        const p = prefix ? `${prefix}/${node.name}` : node.name;
        paths.push(p);
        if (node.children) paths.push(...getAllCategoryPaths(node.children, p));
      }
    });
    return paths;
  };

  const expandAll = () => setExpandedCategories(new Set(getAllCategoryPaths(bookTree)));
  const collapseAll = () => setExpandedCategories(new Set());

  // Reveal current book directly from the tree without waiting for secondary metadata.
  useEffect(() => {
    if (!pathname.startsWith('/books/') || filterKeyword.trim()) return;
    const normalizedPath = pathname.replace(/\/$/, '');
    const slug = normalizedPath.replace(/^\/books\//, '');
    let categoryPaths = findCategoryPathsInTree(bookTree, normalizedPath);
    if (!categoryPaths) {
      const book = allBooks.find(b => b.slug === slug);
      if (!book) return;
      categoryPaths = [];
      let pathSoFar = '';
      for (const cat of book.categoryPath) {
        pathSoFar = pathSoFar ? `${pathSoFar}/${cat}` : cat;
        categoryPaths.push(pathSoFar);
      }
    }

    setExpandedCategories(prev => {
      if (categoryPaths!.every(p => prev.has(p))) return prev;
      const next = new Set(prev);
      for (const p of categoryPaths!) next.add(p);
      return next;
    });
    const scrollTimer = window.setTimeout(() => {
      const list = listRef.current;
      const activeLink = list?.querySelector<HTMLElement>('.sidebar-link-active');
      if (!list || !activeLink) return;
      const listRect = list.getBoundingClientRect();
      const linkRect = activeLink.getBoundingClientRect();
      const targetTop = list.scrollTop + (linkRect.top - listRect.top) - (list.clientHeight - linkRect.height) / 2;
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      list.scrollTo({ top: Math.max(0, targetTop), behavior: reduceMotion ? 'auto' : 'smooth' });
    }, 100);

    return () => window.clearTimeout(scrollTimer);
  }, [pathname, bookTree, allBooks, filterKeyword]);

  useEffect(() => {
    if (!selectedShelf) return;
    setFilterKeyword('');
    const parents = selectedShelf.split('/');
    setExpandedCategories(previous => {
      const next = new Set(previous);
      parents.forEach((_, i) => next.add(parents.slice(0, i + 1).join('/')));
      return next;
    });
    const frame = requestAnimationFrame(() => {
      listRef.current?.querySelector<HTMLElement>(`[data-shelf="${CSS.escape(selectedShelf)}"]`)
        ?.scrollIntoView({ block: 'start' });
    });
    return () => cancelAnimationFrame(frame);
  }, [selectedShelf]);

  const toggleCategory = (categoryPath: string) => {
    const next = new Set(expandedCategories);
    if (next.has(categoryPath)) next.delete(categoryPath);
    else next.add(categoryPath);
    setExpandedCategories(next);
  };

  const renderNode = (node: BookTreeNode, parentPath: string, level = 0): React.ReactNode => {
    const currentPath = parentPath ? `${parentPath}/${node.name}` : node.name;
    const isExpanded = expandedCategories.has(currentPath);
    const indent = level * 12;

    if (node.type === 'category') {
      return (
        <div key={currentPath}>
          <button
            data-shelf={currentPath}
            onClick={() => toggleCategory(currentPath)}
            aria-expanded={isExpanded}
            className="book-tree-category w-full flex items-center gap-2 px-2 py-1.5 text-sm hover:bg-stone-100 rounded-md transition-colors"
            style={{ paddingLeft: `${8 + indent}px` }}
          >
            <ChevronRightIcon className={`w-3.5 h-3.5 text-stone-500 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
            <span className="font-semibold text-stone-900">{node.name}</span>
            <span className="ml-auto text-xs text-stone-400 tabular-nums">{bookCounts.get(currentPath) ?? 0}</span>
          </button>
          {isExpanded && node.children && (
            <div className="space-y-0.5">
              {node.children.map(child => renderNode(child, currentPath, level + 1))}
            </div>
          )}
        </div>
      );
    }

    const isActive = pathname === node.path || pathname === node.path + '/';
    return (
      <Link
        key={node.path}
        href={node.path}
        prefetch={false}
        onClick={() => {
          if (scope === 'library') trackShelfStep('shelf_book_open', node.path.split('/')[2]);
          onBookClick?.();
        }}
        className={`sidebar-link ${isActive ? 'sidebar-link-active' : ''}`}
        style={{ paddingLeft: `${8 + indent + 16}px` }}
      >
        <div className="flex items-start gap-2">
          <BookIcon className="w-3.5 h-3.5 text-stone-400 mt-0.5 flex-shrink-0" />
          <span className="flex-1 line-clamp-2">{node.name}</span>
        </div>
      </Link>
    );
  };

  return (
    <div className="flex flex-col h-full">
      {showFilterInput && (
        <div className="book-tree-filter px-3 py-2">
          <div className="relative">
            <input
              type="text"
              onCompositionStart={() => setComposing(true)} onCompositionEnd={() => setComposing(false)}
              value={filterKeyword}
              onChange={e => setFilterKeyword(e.target.value)}
              aria-label="筛选书库"
              placeholder="搜索书名或作者"
              className="input-brand pe-11"
            />
            <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
            {filterKeyword && (
              <button onClick={() => setFilterKeyword('')} className="touch-icon absolute right-0 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600" aria-label="清除筛选">
                <CloseIcon className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      <div className="book-tree-tools flex items-center gap-2 px-3 py-1 border-b border-stone-200">
        <button onClick={expandAll} className="min-h-11 px-1 text-xs font-medium text-stone-600 hover:text-brand">展开全部</button>
        <span className="text-stone-300">/</span>
        <button onClick={collapseAll} className="min-h-11 px-1 text-xs font-medium text-stone-600 hover:text-brand">折叠全部</button>
      </div>

      <div ref={listRef} className="book-tree-list flex-1 overflow-auto p-2 space-y-1">
        {filteredTree.length > 0 ? (
          <>
            {filteredTree.map(node => renderNode(node, ''))}
            {filterKeyword.trim() && (
              <div className="mt-2 border-t border-stone-200/70 px-2 pt-2">
                <FulltextSearchLink keyword={filterKeyword} onClick={onBookClick} scope={scope} composing={composing}
                  count={filteredTree.reduce((total, node) => total + (bookCounts.get(node.path) ?? 0), 0)} />
              </div>
            )}
          </>
        ) : (
          <div className="py-8 px-2 text-center">
            <p className="mb-2 text-sm text-stone-400">没有匹配的书籍</p>
            <FulltextSearchLink keyword={filterKeyword} onClick={onBookClick} scope={scope} composing={composing} count={0} />
          </div>
        )}
      </div>
    </div>
  );
}
