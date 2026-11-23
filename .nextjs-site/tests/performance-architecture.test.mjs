import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const layoutSource = readFileSync(new URL('../app/layout.tsx', import.meta.url), 'utf8');
const layoutClientSource = readFileSync(new URL('../app/layout-client.tsx', import.meta.url), 'utf8');
const packageJsonSource = readFileSync(new URL('../package.json', import.meta.url), 'utf8');
const settingsContentSource = readFileSync(new URL('../components/SettingsContent.tsx', import.meta.url), 'utf8');
const sidebarSource = readFileSync(new URL('../components/Sidebar.tsx', import.meta.url), 'utf8');
const bookPageClientSource = readFileSync(new URL('../app/books/[slug]/page-client.tsx', import.meta.url), 'utf8');
const bookPageSource = readFileSync(new URL('../app/books/[slug]/page.tsx', import.meta.url), 'utf8');
const homePageSource = readFileSync(new URL('../app/page.tsx', import.meta.url), 'utf8');
const libraryPageSource = readFileSync(new URL('../app/library/page.tsx', import.meta.url), 'utf8');
const booksLibSource = readFileSync(new URL('../lib/books.ts', import.meta.url), 'utf8');
const manifestScriptSource = readFileSync(new URL('../scripts/generate-manifest.js', import.meta.url), 'utf8');

test('root app shell does not serialize the whole library into every page', () => {
  assert.doesNotMatch(layoutSource, /buildBookTree|getAllBookMetas|getAllTopicMetas/);
  assert.doesNotMatch(layoutSource, /<LayoutClient[^>]*(bookTree|allBooks|allTopics)=/s);
  assert.doesNotMatch(layoutClientSource, /bookTree|allBooks|allTopics/);
});

test('offline settings loads the book list from the static build manifest on demand', () => {
  assert.match(settingsContentSource, /fetch\(['"]\/build-manifest\.json['"]\)/);
  assert.doesNotMatch(settingsContentSource, /allBooks\s*:/);
  assert.doesNotMatch(settingsContentSource, /allBooks\.map/);
});

test('dev server generates static library manifests and feeds before serving', () => {
  const packageJson = JSON.parse(packageJsonSource);
  assert.match(
    packageJson.scripts.dev,
    /node scripts\/generate-manifest\.js && node scripts\/generate-feeds\.mjs && next dev/,
  );
});

test('library tree loads on demand for both docked navigation and drawers', () => {
  assert.match(sidebarSource, /if \(!isOpen \|\| bookTree\) return/);
  assert.match(sidebarSource, /fetch\(['"]\/library-tree\.json['"]\)/);
  assert.match(sidebarSource, /\},\s*\[isOpen,\s*bookTree\]\)/);
});

test('opening the library loads metadata for filtering and current-book reveal', () => {
  assert.match(sidebarSource, /fetch\(['"]\/library-books\.json['"]\)/);
  assert.match(sidebarSource, /if \(!isOpen \|\| allBooks\) return/);
  assert.match(sidebarSource, /\},\s*\[isOpen,\s*allBooks\]\)/);
});

test('book page keeps markdown rendering out of the client bundle', () => {
  assert.doesNotMatch(bookPageClientSource, /react-markdown|remark-gfm|remark-math|rehype-/);
  assert.match(bookPageClientSource, /children:\s*React\.ReactNode/);
  assert.match(bookPageSource, /ReactMarkdown/);
  assert.match(bookPageSource, /<BookPageClient[\s\S]*<ReactMarkdown/);
});

test('home page trims client payloads for NewBooks and SearchBar', () => {
  assert.match(homePageSource, /selectRecentBookCandidates\(/);
  assert.match(homePageSource, /<NewBooks\s+books=\{recentBooks\}/);
  assert.match(homePageSource, /allBooks\.map\(\(\{\s*slug\s*\}\)\s*=>\s*\(\{\s*slug\s*\}\)\)/);
  assert.match(homePageSource, /<SearchBar\s+books=\{randomBooks\}/);
});

test('library page does not duplicate full book metadata alongside the tree', () => {
  assert.doesNotMatch(libraryPageSource, /<LibraryClient[^>]*allBooks=/);
  assert.match(libraryPageSource, /<LibraryClient\s+bookTree=\{bookTree\}\s+bookCount=\{/);
  const buildTreeMatch = booksLibSource.match(/export function buildBookTree\(\)[\s\S]*?\n\}/);
  assert.ok(buildTreeMatch, 'buildBookTree should exist in lib/books.ts');
  assert.doesNotMatch(buildTreeMatch[0], /^\s*book,?\s*$/m);
});

test('build-manifest generator writes compact hash-only manifest entries', () => {
  assert.match(manifestScriptSource, /books\[slug\]\s*=\s*\{\s*hash,?\s*\}/);
  assert.match(manifestScriptSource, /topics\[slug\]\s*=\s*\{\s*hash,?\s*\}/);
  assert.match(manifestScriptSource, /content\[`\/books\/\$\{slug\}\/`\]\s*=\s*\{\s*hash:\s*info\.hash,?\s*\}/);
  assert.match(manifestScriptSource, /writeFileSync\(OUTPUT_FILE,\s*JSON\.stringify\(manifest\)\)/);
});
