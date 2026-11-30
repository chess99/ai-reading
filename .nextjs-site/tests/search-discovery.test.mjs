import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const source = path => readFileSync(new URL(path, import.meta.url), 'utf8');

test('local filters carry their query into full-text search, including drawer navigation', () => {
  assert.match(source('../components/FulltextSearchLink.tsx'), /encodeURIComponent\(query\).*&tab=fulltext/);
  assert.match(source('../components/BookTree.tsx'), /FulltextSearchLink keyword=\{filterKeyword\} onClick=\{onBookClick\}/);
  assert.match(source('../components/TopicsDiscovery.tsx'), /FulltextSearchLink keyword=\{keyword\}/);
});

test('empty book matches use the full-text results without changing the selected tab', () => {
  const search = source('../app/search/search-client.tsx');
  assert.match(search, /'书籍' : '正文'/);
  assert.match(search, /useFulltextCount\(/);
  assert.match(search, /booksBadgeCount/);
  assert.match(search, /fulltextBadgeCount/);
  assert.match(search, /没找到想看的书？申请加入书库/);
  assert.match(search, /inlineFulltext = activeTab === 'books' && !!trimmedKeyword && !isComposing && matchedBooks.length === 0/);
  assert.match(search, /useFulltextSearch\(trimmedKeyword, showFulltext && !isComposing\)/);
  assert.match(search, /正文中未找到匹配内容[\s\S]*?btn-outline-brand inline-flex items-center justify-center[^>]*>申请加入书库/);
});
