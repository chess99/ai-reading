import Link from 'next/link';

import { useSearchMeasurement } from '@/hooks/use-search-measurement';
import { trackSearchStep, type SearchScope } from '@/lib/analytics';

interface Props {
  keyword: string;
  scope: Extract<SearchScope, 'library' | 'sidebar' | 'topics'>;
  count: number;
  composing: boolean;
  onClick?: () => void;
}

export default function FulltextSearchLink({ keyword, scope, count, composing, onClick }: Props) {
  const query = keyword.trim();
  useSearchMeasurement(composing ? '' : query, scope, count);
  if (!query) return null;
  return (
    <Link href={`/search?q=${encodeURIComponent(query)}&tab=fulltext`} prefetch={false}
      onClick={() => {
        trackSearchStep('search_fulltext_open', scope, count);
        onClick?.();
      }} className="inline-flex min-h-11 items-center break-all text-sm font-semibold text-brand hover:underline">
      在全部正文中搜索「{query}」 →
    </Link>
  );
}
