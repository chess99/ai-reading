import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { generateFeeds, markdownToFeedHtml, slugifyFeedName } from '../scripts/generate-feeds.mjs';

const siteRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function write(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
}

function countItems(xml) {
  return (xml.match(/<item>/g) || []).length;
}

test('markdownToFeedHtml removes duplicated H1 and keeps full readable HTML', () => {
  const html = markdownToFeedHtml([
    '# 测试书',
    '',
    '第一段正文。',
    '',
    '[站内链接](/about/)',
    '',
    '| 方法 | 作用 |',
    '| --- | --- |',
    '| A | B |',
  ].join('\n'));

  assert.doesNotMatch(html, /<h1>/);
  assert.match(html, /第一段正文/);
  assert.match(html, /href="https:\/\/read\.cearl\.cc\/about\/"/);
  assert.match(html, /<table>/);
});

test('markdownToFeedHtml handles CJK punctuation next to emphasis markers', () => {
  const html = markdownToFeedHtml([
    '填补大脑中的**“心智工具间隙”**（认知科学家大卫·帕金斯提出）。',
    '',
    '读完**《巴菲特之道》**之后，回看**价值投资**的定义。',
    '',
    '`示例**“术语”**文本`',
    '',
    '\\*\\*“术语”\\*\\*',
    '',
    'a**“quote”**b',
  ].join('\n'));

  assert.match(html, /大脑中的<strong>“心智工具间隙”<\/strong>（/);
  assert.match(html, /读完<strong>《巴菲特之道》<\/strong>之后，回看<strong>价值投资<\/strong>的定义/);
  assert.match(html, /<code>示例\*\*“术语”\*\*文本<\/code>/);
  assert.match(html, /<p>\*\*“术语”\*\*<\/p>/);
  assert.match(html, /<p>a\*\*“quote”\*\*b<\/p>/);
});

test('generateFeeds creates full-text RSS, category archives and OPML', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-reading-feeds-'));
  const booksDir = path.join(root, 'books');
  const topicsDir = path.join(root, 'topics');
  const outputDir = path.join(root, 'public');

  write(path.join(booksDir, '科技媒介', 'AI变革', '作者甲-测试新书.md'), `---
slug: ce-shi-xin-shu
title: 测试新书
author: 作者甲
tags: [AI, 测试]
date: '2026-09-30'
---
# 测试新书

这是新书的完整正文。

[关于本站](/about/)
`);
  write(path.join(booksDir, '科技媒介', 'AI变革', '作者乙-测试旧书.md'), `---
slug: ce-shi-jiu-shu
title: 测试旧书
author: 作者乙
tags: [测试]
date: '2026-01-01'
---
# 测试旧书

这是旧书正文。
`);
  write(path.join(booksDir, '科技媒介', 'AI变革', '作者丙-测试更旧书.md'), `---
slug: ce-shi-geng-jiu-shu
title: 测试更旧书
author: 作者丙
tags: [测试]
date: '2025-01-01'
---
# 测试更旧书

这是更旧书正文。
`);
  write(path.join(topicsDir, 'ce-shi-zhu-ti.md'), `---
slug: ce-shi-zhu-ti
title: 测试主题
description: 一个用于验证主题 Feed 的主题。
tags: [测试]
date: '2026-09-29'
entry: 先从测试新书开始。
books:
  - title: 测试新书
    author: 作者甲
    slug: ce-shi-xin-shu
    status: in_library
    reading: start
    role: 起点
    reason: 用它验证主题书单也进入全文 Feed。
---
# 测试主题

这是主题正文。
`);

  const result = generateFeeds({ booksDir, topicsDir, outputDir, recentLimit: 2 });
  assert.deepEqual(result.categories, ['科技媒介']);

  const mainFeed = fs.readFileSync(path.join(outputDir, 'feed.xml'), 'utf8');
  const booksFeed = fs.readFileSync(path.join(outputDir, 'feeds', 'books.xml'), 'utf8');
  const topicsFeed = fs.readFileSync(path.join(outputDir, 'feeds', 'topics.xml'), 'utf8');
  const categoryFeed = fs.readFileSync(path.join(outputDir, 'feeds', 'categories', `${slugifyFeedName('科技媒介')}.xml`), 'utf8');
  const opml = fs.readFileSync(path.join(outputDir, 'feeds', 'ai-reading.opml'), 'utf8');

  assert.equal(countItems(mainFeed), 2, 'main feed should be capped to recent items');
  assert.equal(countItems(booksFeed), 2, 'books feed should be capped to recent items');
  assert.equal(countItems(topicsFeed), 1);
  assert.equal(countItems(categoryFeed), 3, 'category feed should retain the full archive');
  for (const feed of [mainFeed, booksFeed, topicsFeed, categoryFeed]) {
    for (const [, item] of feed.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
      const original = item.match(/<link>([^<]+)<\/link>/)[1];
      assert.ok(item.includes('<dc:creator>晨笙阅读</dc:creator>'));
      assert.ok(item.includes('<dc:rights>https://creativecommons.org/licenses/by/4.0/</dc:rights>'));
      assert.ok(item.includes(`<a href="${original}">晨笙阅读原文</a>`));
      assert.ok(item.includes('<a rel="license" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>'));
    }
  }
  assert.match(booksFeed, /原书作者：<\/strong>作者甲/);
  assert.match(topicsFeed, /从这里开始/);
  assert.match(topicsFeed, /书单与读法/);
  assert.match(topicsFeed, /测试新书/);
  assert.match(topicsFeed, /用它验证主题书单也进入全文 Feed/);

  assert.match(mainFeed, /xmlns:content="http:\/\/purl\.org\/rss\/1\.0\/modules\/content\/"/);
  assert.match(mainFeed, /<content:encoded><!\[CDATA\[/);
  assert.match(mainFeed, /这是新书的完整正文/);
  assert.match(mainFeed, /https:\/\/read\.cearl\.cc\/about\//);
  assert.doesNotMatch(mainFeed, /<enclosure\b/);
  assert.match(mainFeed, /<atom:link href="https:\/\/read\.cearl\.cc\/feed\.xml" rel="self" type="application\/rss\+xml"/);

  assert.match(opml, /feeds\/categories\/ke-ji-mei-jie\.xml/);
  assert.ok(opml.includes('htmlUrl="https://read.cearl.cc/library/ke-ji-mei-jie/"'));
  assert.match(opml, /feeds\/topics\.xml/);
});

test('site build wires feed generation, discovery and the subscription page', () => {
  const packageJson = JSON.parse(fs.readFileSync(path.join(siteRoot, 'package.json'), 'utf8'));
  const layout = fs.readFileSync(path.join(siteRoot, 'app', 'layout.tsx'), 'utf8');
  const settings = fs.readFileSync(path.join(siteRoot, 'components', 'SettingsContent.tsx'), 'utf8');
  const listenPage = fs.readFileSync(path.join(siteRoot, 'app', 'listen', 'page.tsx'), 'utf8');

  assert.match(packageJson.scripts.build, /generate-feeds\.mjs/);
  assert.match(packageJson.scripts.dev, /generate-feeds\.mjs/);
  assert.match(layout, /application\/rss\+xml/);
  assert.match(layout, /\/feed\.xml/);
  assert.match(settings, /href="\/listen"/);
  assert.match(listenPage, /Speech Central/);
  assert.match(listenPage, /ai-reading\.opml/);
});
