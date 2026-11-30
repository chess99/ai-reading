import type { BookTreeNode } from './books';

export function shelfHref(category: string) {
  return `/library/?category=${encodeURIComponent(category)}`;
}

export function indexShelves(tree: BookTreeNode[]) {
  const shelves = new Map<string, BookTreeNode[]>();
  function collect(node: BookTreeNode): BookTreeNode[] {
    if (node.type === 'book') return [node];
    const books = (node.children ?? []).flatMap(collect);
    shelves.set(node.path, books);
    return books;
  }
  const books = tree.flatMap(collect);
  return { books, shelves };
}
