import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { readdirSync } from 'node:fs';
import { slugifyFeedName } from '../scripts/generate-feeds.mjs';
import { indexShelves, shelfHref, shelfSlugs } from '../lib/library-shelves.ts';

test('each top-level shelf has one stable route matching the corresponding feed', () => {
  const roots = readdirSync(new URL('../../books/', import.meta.url), { withFileTypes: true })
    .filter(entry => entry.isDirectory()).map(entry => entry.name);
  assert.deepEqual(new Set(shelfSlugs.keys()), new Set(roots));
  assert.equal(new Set(shelfSlugs.values()).size, roots.length);
  for (const name of roots) assert.equal(shelfHref(name), `/library/${slugifyFeedName(name)}/`);
});

test('category and subsection links share a static page and resolve their book lists', () => {
  const book = { type: 'book', name: '作者 - 书名', path: '/books/sample' };
  const path = '职业组织/领导 & 协作';
  const { shelves, books, bookShelfNames } = indexShelves([{ type: 'category', name: '职业组织', path: '职业组织', children: [
    { type: 'category', name: '领导 & 协作', path, children: [book] },
  ] }]);
  for (const category of ['职业组织', path]) {
    const url = new URL(shelfHref(category), 'https://example.org');
    assert.equal(url.pathname, '/library/zhi-ye-zu-zhi/');
    assert.equal(url.search, '');
    assert.equal(decodeURIComponent(url.hash.slice(1)), category.split('/')[1] ?? '');
    assert.deepEqual(shelves.get(category), [book]);
  }
  assert.deepEqual(books, [book]);
  assert.equal(bookShelfNames.get('/books/sample'), '领导 & 协作');
  assert.equal(shelves.has('不存在'), false);
});

test('book headers and footers link to the shelf and expose desktop sharing', () => {
  const client = readFileSync(new URL('../app/books/[slug]/page-client.tsx', import.meta.url), 'utf8');
  assert.match(client, /aria-label="所属书架"/);
  assert.match(client, /md:inline-flex[\s\S]*?ShareButton/);
  assert.match(client, /shelfHref\(categoryPath.join\('\/'\)\)/);
});

test('wide library layout keeps category nav sticky with filter reset, empty state, and list/grid switch', () => {
  const library = readFileSync(new URL('../app/library/library-client.tsx', import.meta.url), 'utf8');
  assert.match(library, /aria-label="分类书架" className="sticky /);
  assert.match(library, /aria-label="清除筛选"/);
  assert.match(library, /没有找到匹配的书籍/);
  assert.match(library, /useState<LibraryViewMode>\('list'\)/);
  assert.match(library, /aria-label="切换书目视图"/);
  assert.match(library, /viewMode === 'grid'/);
});
