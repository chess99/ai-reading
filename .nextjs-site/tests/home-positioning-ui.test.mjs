import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const homeSource = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8');
const layoutSource = readFileSync(new URL('../app/layout.tsx', import.meta.url), 'utf8');
const layoutClientSource = readFileSync(new URL('../app/layout-client.tsx', import.meta.url), 'utf8');
const librarySource = readFileSync(new URL('../app/library/page.tsx', import.meta.url), 'utf8');
const introSource = readFileSync(new URL('../components/HomeIntro.tsx', import.meta.url), 'utf8');
const headerSource = readFileSync(new URL('../components/Header.tsx', import.meta.url), 'utf8');
const brandSource = readFileSync(new URL('../lib/brand.ts', import.meta.url), 'utf8');
const verificationSource = readFileSync(
  new URL('../public/baidu_verify_codeva-szqh50c7hX.html', import.meta.url),
  'utf8',
).trim();

test('home places reading history and search before topics, shelves and recent updates', () => {
  const continueIndex = homeSource.indexOf('<ContinueReading />');
  const introIndex = homeSource.indexOf('<HomeIntro');
  const searchIndex = homeSource.indexOf('<SearchBar');
  const newBooksIndex = homeSource.indexOf('<NewBooks');

  assert.notEqual(introIndex, -1, 'Home page should include the positioning intro.');
  assert.ok(introIndex < continueIndex && continueIndex < searchIndex, 'Returning readers can resume directly below the masthead.');
  const topicsIndex = homeSource.indexOf('module="topics"');
  const libraryIndex = homeSource.indexOf('module="library"');
  assert.ok(searchIndex < topicsIndex && topicsIndex < libraryIndex && libraryIndex < newBooksIndex);
});

test('home masthead identifies the reading formats without duplicating desktop header links', () => {
  assert.match(introSource, /BRAND_NAME/);
  assert.match(introSource, /书籍解读与主题阅读/);
  assert.match(introSource, /<h1[^>]*>[\s\S]*?\{BRAND_NAME\}[\s\S]*?书籍解读与主题阅读[\s\S]*?<\/h1>/);
  const description = introSource.match(/<p className="page-description">([^<]+)<\/p>/);
  assert.ok(description, 'Home intro should have a plain text description.');
  assert.doesNotMatch(description[1], /[\d{}]/, 'Keep changing totals out of the homepage summary.');
  assert.doesNotMatch(introSource, /浏览主题阅读/);
  assert.doesNotMatch(introSource, /进入书库/);
  assert.match(homeSource, /<HomeModuleAnalytics module="search" className="md:hidden">/);
});

test('desktop header separates content navigation from global utility actions', () => {
  const desktopNavMatch = headerSource.match(/const desktopNav = \[([\s\S]*?)\] as const;/);
  assert.ok(desktopNavMatch, 'Desktop header should define desktopNav.');
  assert.match(desktopNavMatch[1], /href:\s*'\/'/);
  assert.match(desktopNavMatch[1], /href:\s*'\/topics'/);
  assert.match(desktopNavMatch[1], /href:\s*'\/library'/);
  assert.doesNotMatch(desktopNavMatch[1], /href:\s*'\/search'/);

  assert.match(headerSource, /href="\/search"/);
  assert.doesNotMatch(headerSource, /href="\/about"/);
  assert.match(headerSource, /SidebarIcon/);
  assert.doesNotMatch(headerSource, /MenuIcon/);
});

test('public positioning describes reader value before the production method', () => {
  assert.match(brandSource, /用于选书、复盘与主题学习/);
  assert.doesNotMatch(brandSource, /BRAND_TAGLINE = 'AI 驱动/);
  assert.match(brandSource, /内容由 AI 辅助整理，并经过人工校审/);
});

test('baidu verification file is published from the static root', () => {
  assert.equal(verificationSource, 'd52c4a03c59c518d3b465e73df77f2f6');
});

test('home intro exposes visible brand identity without duplicating about or hidden h1 text', () => {
  assert.match(introSource, /BRAND_NAME/);
  assert.doesNotMatch(introSource, /href="\/about"/);
  assert.doesNotMatch(introSource, /<h1[^>]*>[\s\S]*sr-only[\s\S]*<\/h1>/);
  const footerMatch = layoutClientSource.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/);
  assert.ok(footerMatch, 'Global layout should render a footer.');
  assert.match(footerMatch[1], /href="\/about\/"/);
  assert.match(footerMatch[1], /基于完整原书整理与人工校审/);
  assert.doesNotMatch(footerMatch[1], /书籍解读与主题阅读/);
});

test('home page surfaces shelf counts, topic previews, and mobile topic descriptions', () => {
  assert.match(homeSource, /shelfCounts/);
  assert.match(homeSource, /previewBooks/);
  assert.doesNotMatch(homeSource, /hidden text-sm leading-6 text-stone-600 md:block/);
});

test('root layout avoids hardcoding homepage canonical while home and library set distinct canonicals', () => {
  assert.doesNotMatch(layoutSource, /canonical:/);
  assert.match(homeSource, /canonical:\s*`\$\{BASE_URL\}\/`/);
  assert.match(librarySource, /canonical:\s*`\$\{BASE_URL\}\/library\/`/);
});
