import Link from 'next/link';

export default function FulltextSearchLink({ keyword, onClick }: { keyword: string; onClick?: () => void }) {
  const query = keyword.trim();
  if (!query) return null;
  return (
    <Link href={`/search?q=${encodeURIComponent(query)}&tab=fulltext`} prefetch={false}
      onClick={onClick} className="inline-flex min-h-11 items-center break-all text-sm font-semibold text-brand hover:underline">
      在全部正文中搜索「{query}」 →
    </Link>
  );
}
