import type { BookTreeNode } from './books';

// 和分类 RSS 保持相同的固定网址，客户端无需打包拼音词典。
export const shelfSlugs = new Map([
  ['人文艺术', 'ren-wen-yi-shu'],
  ['健康身体', 'jian-kang-shen-ti'],
  ['关系家庭', 'guan-xi-jia-ting'],
  ['历史世界', 'li-shi-shi-jie'],
  ['商业产品', 'shang-ye-chan-pin'],
  ['心理修复', 'xin-li-xiu-fu'],
  ['思维科学', 'si-wei-ke-xue'],
  ['社会公共', 'she-hui-gong-gong'],
  ['科技媒介', 'ke-ji-mei-jie'],
  ['职业组织', 'zhi-ye-zu-zhi'],
  ['自我管理', 'zi-wo-guan-li'],
  ['金钱投资', 'jin-qian-tou-zi'],
]);

export function shelfHref(category: string) {
  const [root, section] = category.split('/');
  const slug = shelfSlugs.get(root);
  if (!slug) throw new Error(`未配置书架网址：${root}`);
  return `/library/${slug}/${section ? '#' + encodeURIComponent(section) : ''}`;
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
