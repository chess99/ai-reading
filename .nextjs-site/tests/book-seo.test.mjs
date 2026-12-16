import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bookSeo } from '../lib/book-seo.ts';

const book = {
  title: '书名', author: '作者甲,作者乙', shareDescription: '分享用语',
  content: '# 书名\n\n## 一句话总结\n\n**全书剧透**：提醒\n\n[关键内容](/link)与**重点**。\n',
};

test('SEO uses the opening text without markdown or spoilers and respects an override', () => {
  const { headline, description } = bookSeo(book);
  assert.equal(headline, '《书名》作者甲、作者乙 · 书籍解读');
  assert.equal(description, '关键内容与重点。');
  assert.equal(bookSeo({ ...book, content: '下文包含全书剧情与结局。\n\n故事开始。' }).description, '故事开始。');
  assert.equal(bookSeo({ ...book, seoDescription: ' 自定义摘要 ' }).description, '自定义摘要');
  assert.equal(bookSeo({ ...book, content: '# 标题' }).description, book.shareDescription);
});

test('long openings end at a sentence boundary when available and avoid broken characters', () => {
  const sentence = '字'.repeat(112) + '。';
  assert.equal(bookSeo({ ...book, content: sentence + '下'.repeat(50) }).description, sentence);
  const clipped = bookSeo({ ...book, content: '𠮷'.repeat(180) }).description;
  assert.equal([...clipped].length, 140);
  assert.ok(clipped.endsWith('𠮷…'));
});
