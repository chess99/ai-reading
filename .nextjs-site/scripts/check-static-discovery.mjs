// 只检查导出的 HTML。内嵌数据里的 URL 无法替代实际可抓取的链接。
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const out = resolve(process.argv[2] ?? 'out');
const read = path => readFileSync(resolve(out, path), 'utf8');
const manifest = JSON.parse(read('build-manifest.json'));
const routes = new Set([...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname));

function page(path) {
  const html = read(path.slice(1) + 'index.html');
  assert.ok(html.includes(`rel="canonical" href="https://read.cearl.cc${path}"`), `规范网址错误 ${path}`);
  return html;
}

function links(html) {
  return [...html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '').matchAll(/<a\b[^>]*\shref="([^"]+)"/g)]
    .map(match => match[1]);
}

function checkArticle(path, book = false) {
  const html = page(path);
  assert.ok(routes.has(path), path);
  const footer = html.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/)?.[1] ?? '';
  assert.deepEqual(links(footer), ['/', '/topics/', '/library/', '/about/'], path);
  const data = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1]);
  const article = book ? data['@graph'].find(item => item['@type'] === 'Article') : data;
  const escape = text => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;')
    .replaceAll("'", '&#x27;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  assert.ok(html.includes(`<title>${escape(article.headline)} | 晨笙阅读</title>`), path);
  assert.ok(article.description && html.includes(`name="description" content="${escape(article.description)}"`), path);
  if (book) {
    const card = html.match(/property="og:description" content="([^"]+)"/)?.[1];
    assert.ok(card && html.includes(`name="twitter:description" content="${card}"`), path);
  }
  return html;
}

const home = page('/');
const library = page('/library/');
assert.doesNotMatch(library, /BAILOUT_TO_CLIENT_SIDE_RENDERING/);
assert.ok(!routes.has('/search/'));
assert.match(page('/search/'), /name="robots" content="noindex/);
assert.match(home, /<h1\b[^>]*>[^<]*晨笙阅读/);
const homeLinks = links(home);
const shelves = homeLinks.filter(url => /^\/library\/[^/]+\/$/.test(url));
assert.equal(new Set(shelves).size, 12);
assert.ok(homeLinks.filter(url => url.startsWith('/books/')).length <= 12);
assert.equal(homeLinks.filter(url => /^\/topics\/[^/]+\/$/.test(url)).length, 3);

const libraryLinks = links(library);
const books = new Set();
for (const path of shelves) {
  assert.ok(routes.has(path) && libraryLinks.includes(path), path);
  const shelf = page(path);
  const items = links(shelf).filter(url => url.startsWith('/books/'));
  assert.ok(items.length > 0, path);
  for (const book of items) {
    assert.ok(!books.has(book), `重复书目 ${book}`);
    books.add(book);
    const backLinks = links(checkArticle(book, true));
    assert.ok(backLinks.includes(path), book);
    const anchors = backLinks.filter(url => url.startsWith(path + '#'));
    assert.ok(anchors.length >= 2, book);
    for (const url of anchors) {
      const section = decodeURIComponent(url.split('#')[1]);
      assert.ok(shelf.includes(`id="${section}"`), `${book} → ${url}`);
    }
  }
}
assert.deepEqual(books, new Set(Object.keys(manifest.books).map(slug => `/books/${slug}/`)));
for (const slug of Object.keys(manifest.topics)) checkArticle(`/topics/${slug}/`);
console.log(`静态链接与元数据通过：${shelves.length} 个分类，${books.size} 本书，${manifest.topicsCount} 个主题。`);
