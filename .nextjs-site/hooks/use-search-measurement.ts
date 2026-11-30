import { useEffect } from 'react';
import { trackSearchStep, type SearchScope } from '@/lib/analytics';

// undefined 表示等待查询，null 表示检索失败。只观察已稳定的筛选结果。
export function useSearchMeasurement(query: string, scope: SearchScope, count: number | null | undefined) {
  useEffect(() => {
    if (!query || count === undefined) return;
    if (scope === 'fulltext' || scope === 'inline_fulltext') {
      trackSearchStep('search_results_shown', scope, count);
      return;
    }
    const timer = setTimeout(() => trackSearchStep('search_results_shown', scope, count), 350);
    return () => clearTimeout(timer);
  }, [query, scope, count]);
}
