import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Markdown from 'react-markdown';
import { readingRemarkPlugins } from '../lib/markdown.mjs';

test('reading Markdown preserves numeric ranges and supports double-tilde deletions', () => {
  const ranges = '推移 1~3 小时，凌晨 3~4 点起床。';
  const html = renderToStaticMarkup(
    createElement(Markdown, { remarkPlugins: readingRemarkPlugins }, ranges + '~~旧文~~'),
  );
  assert.equal(html, '<p>' + ranges + '<del>旧文</del></p>');
});
