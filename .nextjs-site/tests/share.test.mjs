import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { getSharePayload } from '../lib/share.ts';

test('书页原生分享只传标题和规范网址，复制时保留完整文案', () => {
  const title = '万古江河 · 许倬云';
  const text = '唐代雅乐十部里本土音乐只占一部，中国文化正是在消化碰撞中长大的。';
  const url = 'https://read.cearl.cc/books/wan-gu-jiang-he/';
  const payload = getSharePayload(
    { title, text, url, shareAsLink: true, eventAction: 'share_book' },
    url + '?from=search#chapter',
  );
  assert.deepEqual(payload.shareData, { title, url });
  assert.equal(payload.clipboardText, [title, text, url].join('\n'));
});

test('移动端和桌面端的书页分享都使用链接模式', () => {
  for (const path of ['../app/layout-client.tsx', '../app/books/[slug]/page-client.tsx']) {
    const source = readFileSync(new URL(path, import.meta.url), 'utf8');
    assert.match(source, /shareAsLink: true,\s*eventAction: 'share_book'/);
  }
});

test('主题原生分享保留简介，复制时只取网址', () => {
  const title = '主题阅读';
  const text = '主题简介';
  const url = 'https://read.cearl.cc/topics/example/';
  const payload = getSharePayload({ title, text, eventAction: 'share_topic' }, url);
  assert.deepEqual(payload.shareData, { title, text, url });
  assert.equal(payload.clipboardText, url);
});
