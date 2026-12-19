import type { Metadata } from 'next';
import Link from 'next/link';
import { shelfSlugs, shelfHref } from '@/lib/library-shelves';
import { getAllTopicMetas, getTopicDetailBySlug } from '@/lib/topics';
import { getAllBookMetas } from '@/lib/books';
import { selectRecentBookCandidates } from '@/lib/recent-books.mjs';
import SearchBar from '@/components/SearchBar';
import ContinueReading from '@/components/ContinueReading';
import NewBooks from '@/components/NewBooks';
import HomeIntro from '@/components/HomeIntro';
import HomeModuleAnalytics from '@/components/HomeModuleAnalytics';
import { ChevronRightIcon } from '@/components/Icons';
import { BASE_URL } from '@/lib/config';
import { BRAND_NAME, SITE_DESCRIPTION, SITE_TITLE } from '@/lib/brand';

export const metadata: Metadata = {
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: `${BASE_URL}/`,
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: `${BASE_URL}/`,
    siteName: BRAND_NAME,
    type: 'website',
    locale: 'zh_CN',
    images: [
      {
        url: `${BASE_URL}/share-image.png?v=5`,
        width: 512,
        height: 512,
        alt: BRAND_NAME,
      },
    ],
  },
};

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${BASE_URL}/#website`,
      name: BRAND_NAME,
      alternateName: ['ai-reading'],
      url: `${BASE_URL}/`,
      description: SITE_DESCRIPTION,
      inLanguage: 'zh-CN',
      publisher: {
        '@id': `${BASE_URL}/#organization`,
      },
      creator: {
        '@type': 'Person',
        '@id': 'https://cearl.cc/#person',
        name: '晨笙',
        alternateName: 'Cearl',
        url: 'https://cearl.cc/',
      },
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: `${BASE_URL}/search/?q={search_term_string}`,
        },
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@type': 'Organization',
      '@id': `${BASE_URL}/#organization`,
      name: BRAND_NAME,
      url: `${BASE_URL}/`,
      description: SITE_DESCRIPTION,
      logo: {
        '@type': 'ImageObject',
        url: `${BASE_URL}/icon-512.png?v=5`,
        width: 512,
        height: 512,
      },
      founder: {
        '@type': 'Person',
        '@id': 'https://cearl.cc/#person',
        name: '晨笙',
        alternateName: 'Cearl',
        url: 'https://cearl.cc/',
      },
      sameAs: [
        'https://github.com/chess99/ai-reading',
      ],
    },
  ],
};

export default function HomePage() {
  const allBooks = getAllBookMetas();
  const topics = getAllTopicMetas();
  const featured = ['ke-chi-xu-xi-guan', 'chang-qi-tou-zi', 'dian-ying-guan-kan']
    .map(slug => getTopicDetailBySlug(slug))
    .filter((topic): topic is NonNullable<typeof topic> => topic !== null)
    .map(topic => ({
      slug: topic.slug,
      title: topic.title,
      description: topic.description,
      bookCount: topic.bookCount,
      previewBooks: topic.books
        .filter(item => item.status === 'in_library')
        .slice(0, 2)
        .map(item => item.title),
    }));
  const shelfCounts = new Map<string, number>();
  for (const book of allBooks) {
    const root = book.categoryPath[0];
    if (root) shelfCounts.set(root, (shelfCounts.get(root) ?? 0) + 1);
  }
  const renderedAt = Date.now();
  const recentBooks = selectRecentBookCandidates(allBooks, renderedAt);
  const randomBooks = allBooks.map(({ slug }) => ({ slug }));

  return (
    <div className="page-container">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd).replace(/</g, '\\u003c') }}
      />
      <div className="page-content-6xl">
        <HomeModuleAnalytics module="intro">
          <HomeIntro bookCount={allBooks.length} topicCount={topics.length} randomBooks={randomBooks} />
        </HomeModuleAnalytics>

        <HomeModuleAnalytics module="continue">
          <ContinueReading />
        </HomeModuleAnalytics>

        {/* Search Bar (mobile only; desktop uses Header global search) */}
        <HomeModuleAnalytics module="search" className="md:hidden">
          <div className="mb-8">
            <SearchBar books={randomBooks} />
          </div>
        </HomeModuleAnalytics>

        <HomeModuleAnalytics module="topics" className="mb-8 md:mb-10">
          <section aria-labelledby="featured-topics">
            <div className="mb-3.5 flex items-center justify-between gap-4">
              <h2 id="featured-topics" className="section-title">精选主题</h2>
              <Link
                href="/topics/"
                className="inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-brand transition-colors hover:underline focus-visible:rounded-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20"
              >
                全部 {topics.length} 个主题
                <ChevronRightIcon className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {featured.map((topic, index) => (
                <Link key={topic.slug} href={`/topics/${topic.slug}/`} prefetch={false}
                  data-home-position={index + 1} data-home-item-slug={topic.slug}
                  className="surface-card surface-card-hover group flex flex-col p-4 md:p-5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-bold text-stone-900 group-hover:text-brand">{topic.title}</h3>
                    <span className="shrink-0 text-xs tabular-nums text-stone-500">{topic.bookCount} 本</span>
                  </div>
                  <p className="mt-2 line-clamp-2 flex-1 text-sm leading-6 text-stone-600">{topic.description}</p>
                  {topic.previewBooks.length > 0 && (
                    <p className="mt-3 truncate border-t border-(--color-border)/70 pt-2.5 text-xs text-stone-500">
                      含{topic.previewBooks.map(title => `《${title}》`).join('')}等
                    </p>
                  )}
                </Link>
              ))}
            </div>
          </section>
        </HomeModuleAnalytics>

        <HomeModuleAnalytics module="library" className="mb-8 md:mb-10">
          <section aria-labelledby="shelves">
            <div className="mb-3.5 flex items-center justify-between gap-4">
              <h2 id="shelves" className="section-title">分类书架</h2>
              <Link
                href="/library/"
                prefetch={false}
                data-home-item-slug="library"
                className="inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-brand transition-colors hover:underline focus-visible:rounded-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/20"
              >
                全部 {allBooks.length} 本书
                <ChevronRightIcon className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
              {Array.from(shelfSlugs, ([name, slug]) => (
                <Link key={slug} href={shelfHref(name)} prefetch={false} data-home-item-slug={slug}
                  className="surface-card surface-card-hover group flex min-h-12 items-center justify-between gap-2 px-3.5 py-2.5 text-sm md:px-4 md:py-3">
                  <span className="font-semibold text-stone-800 transition-colors group-hover:text-brand">{name}</span>
                  <span className="shrink-0 text-xs tabular-nums text-stone-500">{shelfCounts.get(name) ?? 0}</span>
                </Link>
              ))}
            </div>
          </section>
        </HomeModuleAnalytics>

        <HomeModuleAnalytics module="latest">
          <NewBooks books={recentBooks} renderedAt={renderedAt} />
        </HomeModuleAnalytics>
      </div>
    </div>
  );
}
