import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { filterTopics, normalizeTopicSearch } from '../lib/topic-discovery.ts';
import {
  clearRecentTopics,
  getRecentTopicSlugs,
  recordTopicVisit,
} from '../lib/reading-state.ts';
const topics = [
  { slug: 'care', title: '照护', description: '患者意愿', entry: '长期照顾家人', domains: ['健康', '关系'], searchText: 'the soul of care 阿瑟 克莱曼' },
  { slug: 'science', title: '物理世界', description: '时空与量子', entry: '物理阅读', domains: ['科学'], searchText: 'seven brief lessons' },
  { slug: 'anxiety', title: '理解焦虑', description: '求助与恢复', entry: '持续困扰', domains: ['心理', '健康'], searchText: 'anxiety workbook' },
];
test('topics can be discovered through every assigned domain without a parent', () => {
  assert.deepEqual(filterTopics(topics, '', '关系').map(t => t.slug), ['care']);
  assert.deepEqual(filterTopics(topics, '', '健康').map(t => t.slug), ['care', 'anxiety']);
});
test('search matches all terms, original titles, full-width text and entry situations', () => {
  assert.equal(normalizeTopicSearch('  ＡＩ   Work  '), 'ai work');
  assert.deepEqual(filterTopics(topics, 'SOUL care').map(t => t.slug), ['care']);
  assert.deepEqual(filterTopics(topics, '长期 家人').map(t => t.slug), ['care']);
  assert.deepEqual(filterTopics(topics, '焦虑', '科学'), []);
  assert.deepEqual(filterTopics(topics, '   '), topics);
  assert.deepEqual(filterTopics(topics, 'does not exist'), []);
});

test('recent topic history uses bounded LRU order and fails safely on malformed storage', t => {
  const storage = new Map();
  const prevWindow = globalThis.window;
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  globalThis.window = { dispatchEvent: () => true };
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: key => storage.delete(key),
    },
  });
  t.after(() => {
    if (prevWindow === undefined) delete globalThis.window;
    else globalThis.window = prevWindow;
    if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor);
    else delete globalThis.localStorage;
  });

  recordTopicVisit('a');
  recordTopicVisit('b');
  recordTopicVisit('c');
  recordTopicVisit('b');
  assert.deepEqual(getRecentTopicSlugs(), ['b', 'c', 'a']);

  recordTopicVisit('d');
  recordTopicVisit('e');
  recordTopicVisit('f');
  assert.deepEqual(getRecentTopicSlugs(), ['f', 'e', 'd', 'b', 'c']);

  clearRecentTopics();
  assert.deepEqual(getRecentTopicSlugs(), []);

  storage.set('ai-reading:recent-topics', '{broken json');
  assert.deepEqual(getRecentTopicSlugs(), []);
});

test('topics discovery shows minimalist recent pills and subtle read counts while tracking active pages', () => {
  const discoverySource = readFileSync(new URL('../components/TopicsDiscovery.tsx', import.meta.url), 'utf8');
  const cardSource = readFileSync(new URL('../components/TopicCard.tsx', import.meta.url), 'utf8');
  const topicPageSource = readFileSync(new URL('../app/topics/[slug]/page.tsx', import.meta.url), 'utf8');

  assert.match(discoverySource, /!isFiltering && recentTopics\.length > 0/);
  assert.match(discoverySource, /最近看过/);
  assert.match(discoverySource, /清空/);
  assert.match(discoverySource, /getRecentTopicSlugs/);
  assert.match(discoverySource, /getReadBookSlugs/);
  assert.match(discoverySource, /<TopicCard key=\{topic\.slug\} topic=\{topic\} readCount=\{readCount\}/);
  assert.match(cardSource, /已读 \{readCount\} 本/);
  assert.match(topicPageSource, /<TopicVisitTracker slug=\{topic\.slug\}/);
});
