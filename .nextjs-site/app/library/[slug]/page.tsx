import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageHeading from '@/components/PageHeading';
import { getAllBookMetas, type BookMeta } from '@/lib/books';
import { BRAND_NAME } from '@/lib/brand';
import { BASE_URL } from '@/lib/config';
import { shelfSlugs } from '@/lib/library-shelves';

type ShelfProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return Array.from(shelfSlugs.values(), slug => ({ slug }));
}

function getShelf(slug: string) {
  const name = Array.from(shelfSlugs).find(([, value]) => value === slug)?.[0];
  if (!name) notFound();
  const books = getAllBookMetas().filter(book => book.categoryPath[0] === name);
  const sections = new Map<string, BookMeta[]>();
  for (const book of books) {
    const section = book.categoryPath[1];
    const entries = sections.get(section) ?? [];
    entries.push(book);
    sections.set(section, entries);
  }
  const groups = Array.from(sections).sort(([a], [b]) => a.localeCompare(b, 'zh-CN'));
  for (const [, entries] of groups) entries.sort((a, b) => a.title.localeCompare(b.title, 'zh-CN'));
  return { name, count: books.length, groups };
}

export async function generateMetadata({ params }: ShelfProps): Promise<Metadata> {
  const { slug } = await params;
  const { name, count, groups } = getShelf(slug);
  const url = `${BASE_URL}/library/${slug}/`;
  const title = `${name}书架 · ${count} 本书籍解读 | ${BRAND_NAME}`;
  const description = `浏览${name}书架的 ${count} 本书，按${groups.slice(0, 4).map(([group]) => group).join('、')}等方向查找书籍解读。`;
  return {
    title, description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: BRAND_NAME, type: 'website', locale: 'zh_CN' },
    twitter: { card: 'summary', title, description },
  };
}

export default async function ShelfPage({ params }: ShelfProps) {
  const { name, count, groups } = getShelf((await params).slug);
  return (
    <div className="page-container">
      <div className="page-content-4xl">
        <Link href="/library/" className="mb-4 inline-block text-sm font-semibold text-brand hover:underline">← 全部书架</Link>
        <PageHeading title={name} description={`${groups.length} 个书架 · ${count} 本书`} />
        <div className="grid items-start gap-8 lg:grid-cols-[12rem_minmax(0,1fr)]">
          <nav aria-label="书架目录" className="flex flex-wrap gap-2 lg:sticky lg:top-5 lg:max-h-[80dvh] lg:flex-col lg:flex-nowrap lg:gap-1 lg:overflow-y-auto">
            {groups.map(([section, entries]) => (
              <a key={section} href={`#${encodeURIComponent(section)}`}
                className="flex items-center justify-between gap-2 rounded-lg bg-stone-100 px-3 py-2 text-sm hover:text-brand lg:bg-transparent lg:hover:bg-stone-100">
                {section}<span className="text-xs tabular-nums text-stone-500">{entries.length}</span>
              </a>
            ))}
          </nav>
          <div className="min-w-0 space-y-10">
            {groups.map(([section, entries]) => (
              <section key={section} id={section} className="scroll-mt-5">
                <h2 className="section-title mb-3">{section}</h2>
                <ul className="divide-y divide-stone-200/80">
                  {entries.map(book => (
                    <li key={book.slug}>
                      <Link href={`/books/${book.slug}/`} prefetch={false}
                        className="group flex min-h-12 flex-col justify-center gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-5">
                        <span className="min-w-0 font-semibold break-words text-stone-900 group-hover:text-brand">{book.title}</span>
                        <span className="text-sm text-stone-500 sm:max-w-[40%] sm:text-right">{book.author}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
