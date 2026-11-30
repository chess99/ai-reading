import type { BookTreeNode } from './books';

export function shelfHref(category: string) {
  return `/library/?category=${encodeURIComponent(category)}`;
}

export function indexShelves(tree: BookTreeNode[]) {
  const shelves = new Map<string, BookTreeNode[]>();
  const bookShelfNames = new Map<string, string>();
  function collect(node: BookTreeNode, parentName = ''): BookTreeNode[] {
    if (node.type === 'book') {
      if (parentName) bookShelfNames.set(node.path, parentName);
      return [node];
    }
    const books = (node.children ?? []).flatMap(child => collect(child, node.name));
    shelves.set(node.path, books);
    return books;
  }
  const books = tree.flatMap(node => collect(node));
  return { books, shelves, bookShelfNames };
}
