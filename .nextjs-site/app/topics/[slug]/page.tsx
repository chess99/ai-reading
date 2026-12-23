import type { Metadata } from 'next';
import type { ComponentProps } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';
import rehypeHighlight from 'rehype-highlight';
import rehypeKatex from 'rehype-katex';
import ShareButton from '@/components/ShareButton';
import TopicBookCard from '@/components/TopicBookCard';
import TopicCard from '@/components/TopicCard';
import TopicVisitTracker from '@/components/TopicVisitTracker';
import { BRAND_NAME } from '@/lib/brand';
import { CONTENT_LICENSE_URL } from '@/lib/content-license.mjs';
import { BASE_URL } from '@/lib/config';
import { readingRemarkPlugins } from '@/lib/markdown.mjs';
import { TOPIC_MODE_LABELS } from '@/lib/topic-discovery';
import { remarkTopicBookLinks } from '@/lib/topic-book-links';
import { rehypeSearchAnchors } from '@/lib/search-anchors.mjs';
import SearchHighlights from '@/components/SearchHighlights';
import { type TopicDetail, getAllTopicRouteSlugs, getTopicDetailBySlug, getTopicLegacyRoute, getRelatedTopics } from '@/lib/topics';
import { getContentVersion } from '@/lib/build-info';

function topicSeo(topic: TopicDetail) {
  const headline = `${topic.title} · ${topic.bookCount} 本推荐书目`;
  const starters = topic.books.filter(book => book.reading === 'start').slice(0, 2);
  const suggested = starters.map(book => `《${book.title}》`).join('、');
  const description = suggested ? `${topic.description}从${suggested}读起。` : topic.description;
  return { headline, description };
}

interface TopicPageProps { params: Promise<{ slug: string }>; }
export async function generateStaticParams() { return getAllTopicRouteSlugs().map(slug => ({ slug })); }
export async function generateMetadata({ params }: TopicPageProps): Promise<Metadata> {
  const { slug } = await params;
  const legacy = getTopicLegacyRoute(slug);
  if (legacy) {
    const target = legacy.targets.length === 1 ? getTopicDetailBySlug(legacy.targets[0]) : null;
    return { title: `${legacy.title} | ${BRAND_NAME}`, robots: { index: false, follow: true },
      alternates: { canonical: `${BASE_URL}/topics/${target?.slug || slug}/` } };
  }
  const topic = getTopicDetailBySlug(slug);
  if (!topic) return { title: `主题未找到 - ${BRAND_NAME}` };
  const url = `${BASE_URL}/topics/${topic.slug}/`;
  const { headline, description } = topicSeo(topic);
  return { title: `${headline} | ${BRAND_NAME}`, description,
    other: { 'ai-reading-content': getContentVersion(`/topics/${topic.slug}/`) },
    twitter: { card: 'summary', title: topic.title, description: topic.description, images: [`${BASE_URL}/share-image.png?v=5`] },
    keywords: [topic.title, '主题阅读', ...topic.tags], alternates: { canonical: url },
    openGraph: { title: topic.title, description: topic.description, url, type: 'article', locale: 'zh_CN', siteName: BRAND_NAME,
      images: [{ url: `${BASE_URL}/share-image.png?v=5`, width: 512, height: 512, alt: topic.title }] } };
}
export default async function TopicPage({ params }: TopicPageProps) {
  const { slug } = await params;
  const legacy = getTopicLegacyRoute(slug);
  if (legacy) {
    const targets = legacy.targets.flatMap(target => { const topic = getTopicDetailBySlug(target); return topic ? [topic] : []; });
    if (!targets.length) notFound();
    return <article className="page-container"><div className="mx-auto max-w-3xl py-8">
      <h1 className="page-title">{legacy.title}</h1>
      <p className="my-6 leading-7 text-stone-600">{targets.length === 1 ? '继续阅读这个主题：' : '选择你想了解的问题：'}</p>
      <div className="space-y-4">{targets.map(topic => <TopicCard key={topic.slug} topic={topic} variant="card" />)}</div>
      <Link href="/topics/" className="mt-6 inline-block text-sm font-bold text-brand">浏览全部主题</Link>
    </div></article>;
  }
  const topic = getTopicDetailBySlug(slug);
  if (!topic) notFound();
  const related = getRelatedTopics(topic);
  const content = topic.content.replace(/^\s*#\s+[^\n\r]+(?:\r?\n)+/, '');
  const hasHistoryMap = content.includes('<section id="history-map">');
  const hasMath = content.includes('$');
  const hasCodeBlock = content.includes('```') || content.includes('~~~');
  const remarkPlugins: ComponentProps<typeof ReactMarkdown>['remarkPlugins'] = hasMath
    ? [...readingRemarkPlugins, remarkMath, [remarkTopicBookLinks, topic.books]]
    : [...readingRemarkPlugins, [remarkTopicBookLinks, topic.books]];
  const rehypePlugins: ComponentProps<typeof ReactMarkdown>['rehypePlugins'] = [
    rehypeRaw,
    rehypeSanitize,
    rehypeSearchAnchors,
    ...(hasMath ? [rehypeKatex] : []),
    ...(hasCodeBlock ? [rehypeHighlight] : []),
  ];
  const starters = topic.books.map((book, index) => ({ book, index })).filter(item => item.book.reading === 'start');
  const url = `${BASE_URL}/topics/${topic.slug}/`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    ...topicSeo(topic),
    license: CONTENT_LICENSE_URL,
    url,
    inLanguage: 'zh-CN',
    dateModified: topic.date,
    isPartOf: { '@id': `${BASE_URL}/#website`, '@type': 'WebSite', name: BRAND_NAME, url: `${BASE_URL}/` },
    author: { '@type': 'Organization', '@id': `${BASE_URL}/#organization`, name: BRAND_NAME, url: `${BASE_URL}/` },
    publisher: { '@type': 'Organization', '@id': `${BASE_URL}/#organization`, name: BRAND_NAME, url: `${BASE_URL}/` },
  };
  return <article className="reading-page mx-auto w-full">
    <SearchHighlights />
    <TopicVisitTracker slug={topic.slug} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
    <div className="mx-auto max-w-7xl">
      <Link href="/topics/" prefetch={false} className="mb-5 hidden text-sm font-semibold text-brand md:inline-block">← 全部主题</Link>
      <div className="topic-reading-layout">
        <div className="min-w-0 flex-1">
          <section data-pagefind-body className="reader-card surface-card">
            <header className="border-b border-(--color-border) pb-6">
              <p data-pagefind-ignore className="mb-3 text-xs font-bold text-brand">{topic.domains.join(' · ')} <span className="mx-2 text-stone-300">/</span> {TOPIC_MODE_LABELS[topic.mode]}</p>
              <div className="flex items-start justify-between gap-4">
                <h1 data-pagefind-meta="title" data-pagefind-weight="5" className="page-title break-words">{topic.title}</h1>
                <ShareButton shareConfig={{ title: topic.title, text: topic.description, url, eventAction: 'share_topic', eventLabel: topic.title }}
                  className="hidden h-10 flex-shrink-0 items-center gap-2 rounded-lg border border-stone-200 px-3 text-sm font-semibold text-stone-700 md:inline-flex"
                  iconClassName="h-4 w-4" showLabel />
              </div>
              <p className="mt-4 text-base leading-7 text-stone-600">{topic.description}</p>
              <p className="mt-4 text-xs text-stone-500">书单 {topic.bookCount} 本 · 解读 {topic.availableCount} 本可读</p>
            </header>
            <section aria-labelledby="starting-books" className="my-7 rounded-xl border border-(--color-border) bg-(--color-surface-muted)/60 p-4 md:p-5">
              <h2 id="starting-books" className="text-lg font-black text-stone-950">从这里开始</h2>
              <p className="mb-4 mt-2 text-sm leading-6 text-stone-600">{topic.entry}</p>
              <div className={`grid gap-3 ${starters.length > 1 ? 'sm:grid-cols-2' : ''}`}>
                {starters.map(({ book, index }) => <TopicBookCard key={book.title} book={book} index={index} entry />)}
              </div>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-brand">
                <a href="#reading-list" className="hover:underline">查看完整书单与读法 ↓</a>
                {hasHistoryMap && <a href="#history-map" className="hover:underline">对照历史地图 ↓</a>}
              </div>
            </section>
            <div data-search-content className="markdown-content">
              <ReactMarkdown remarkPlugins={remarkPlugins}
                rehypePlugins={rehypePlugins}
                components={{ a: ({ href, title, children }) => href?.startsWith('/books/') || href?.startsWith('/topics/') ? <Link href={href} prefetch={false} title={title}>{children}</Link> : <a href={href} title={title}>{children}</a>,
                  section: ({ node, children, ...props }) => {
                    // rehype-sanitize prefixes IDs supplied by the article.
                    if (props.id !== 'user-content-history-map') return <section {...props}>{children}</section>;
                    return <section id="history-map" aria-label="中国历史地图" className="scroll-mt-24">
                      {children}
                      <iframe src="https://deanchen.me/jiangshan-map/?embed=1" title="江山时序交互历史地图"
                        loading="lazy" className="block h-[440px] w-full rounded-xl border border-(--color-border) sm:h-[500px]" />
                    </section>;
                  },
                  table: ({ children, ...props }) => <div className="markdown-table-wrapper"><table {...props}>{children}</table></div> }}>
                {content}
              </ReactMarkdown>
            </div>
          </section>
        </div>
        <aside id="reading-list" aria-label="完整书单" className="topic-reading-list min-w-0 scroll-mt-6">
          <div className="surface-card bg-(--color-surface-muted)/45 p-5 md:p-6">
            <h2 className="mb-5 text-xl font-black text-stone-950">书单与读法</h2>
            <div className="space-y-3">{topic.books.map((book, index) => <TopicBookCard key={`${book.title}-${book.author}`} book={book} index={index} />)}</div>
          </div>
        </aside>
      </div>
      {related.length > 0 && <section aria-labelledby="related-topics" className="mt-7">
        <h2 id="related-topics" className="mb-4 text-xl font-black text-stone-950">继续探索</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{related.map(item => <TopicCard key={item.slug} topic={item} variant="card" />)}</div>
      </section>}
    </div>
  </article>;
}
