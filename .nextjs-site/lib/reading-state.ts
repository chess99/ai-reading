import type { ReadingPosition } from './reading-position';

export interface ReadingState {
  bookSlug: string;
  bookTitle: string;
  bookAuthor: string;
  timestamp: number;
  position?: ReadingPosition;
}

const HISTORY_KEY = 'reading-state-history';
const LEGACY_KEY = 'reading-state-last-book';
const MAX_HISTORY = 5;
const READ_BOOKS_KEY = 'ai-reading:read-books';
const MAX_READ_BOOKS = 500;
const RECENT_TOPICS_KEY = 'ai-reading:recent-topics';
const MAX_RECENT_TOPICS = 5;
export const RECENT_TOPICS_CHANGE_EVENT = 'ai-reading:recent-topics-change';

/** 将当前书插入历史队首，去重，最多保留 MAX_HISTORY 条 */
export function saveToHistory(state: ReadingState): void {
  if (typeof window === 'undefined') return;
  try {
    const history = getReadingHistory();
    const deduped = history.filter(s => s.bookSlug !== state.bookSlug);
    const previous = history.find(s => s.bookSlug === state.bookSlug);
    const next = [{ ...previous, ...state }, ...deduped].slice(0, MAX_HISTORY);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch (error) {
    console.error('Failed to save reading history:', error);
  }
}

/** 读取历史记录，index 0 为最近。首次调用时迁移旧格式数据。 */
export function getReadingHistory(): ReadingState[] {
  if (typeof window === 'undefined') return [];
  try {
    // 迁移旧 key
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) {
      const old = JSON.parse(legacy) as ReadingState;
      const existing = localStorage.getItem(HISTORY_KEY);
      if (!existing) {
        localStorage.setItem(HISTORY_KEY, JSON.stringify([old]));
      }
      localStorage.removeItem(LEGACY_KEY);
    }

    const saved = localStorage.getItem(HISTORY_KEY);
    if (!saved) return [];
    const entries = JSON.parse(saved);
    return Array.isArray(entries) ? entries.filter(entry => typeof entry?.bookSlug === 'string') : [];
  } catch (error) {
    console.error('Failed to load reading history:', error);
    return [];
  }
}

/** 滚动只更新已有记录，不改变最近打开的书籍顺序。 */
export function saveBookPosition(slug: string, position: ReadingPosition, returnedToTop: boolean) {
  if (position.scrollTop <= 80 && !returnedToTop) return;
  try {
    const history = getReadingHistory();
    const book = history.find(entry => entry.bookSlug === slug);
    if (!book) return;
    if (position.scrollTop <= 80) delete book.position;
    else book.position = position;
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch { /* 存储不可用时仍可继续阅读。 */ }
}

/** 清空历史（保留供将来 UI 使用） */
export function clearReadingHistory(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch (error) {
    console.error('Failed to clear reading history:', error);
  }
}

/** 读取已实际阅读过的书籍 slug 列表（与 5 条继续阅读历史独立）。 */
export function getReadBookSlugs(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const saved = localStorage.getItem(READ_BOOKS_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string' && item.length > 0) : [];
  } catch {
    return [];
  }
}

export function isBookRead(slug: string): boolean {
  if (!slug) return false;
  return getReadBookSlugs().includes(slug);
}

export function markBookAsRead(slug: string): void {
  if (typeof window === 'undefined' || !slug) return;
  try {
    const current = getReadBookSlugs().filter(item => item !== slug);
    const next = [slug, ...current].slice(0, MAX_READ_BOOKS);
    localStorage.setItem(READ_BOOKS_KEY, JSON.stringify(next));
    window.dispatchEvent?.(new Event('ai-reading:read-books-change'));
  } catch { /* 存储不可用时仍可继续阅读。 */ }
}

/** 读取最近访问的主题 slug 列表（纯 LRU，最多 MAX_RECENT_TOPICS 条）。 */
export function getRecentTopicSlugs(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const saved = localStorage.getItem(RECENT_TOPICS_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string' && item.length > 0).slice(0, MAX_RECENT_TOPICS)
      : [];
  } catch {
    return [];
  }
}

export function recordTopicVisit(slug: string): void {
  if (typeof window === 'undefined' || !slug) return;
  try {
    const current = getRecentTopicSlugs().filter(item => item !== slug);
    const next = [slug, ...current].slice(0, MAX_RECENT_TOPICS);
    localStorage.setItem(RECENT_TOPICS_KEY, JSON.stringify(next));
    window.dispatchEvent?.(new Event(RECENT_TOPICS_CHANGE_EVENT));
  } catch { /* 存储不可用时仍可继续浏览。 */ }
}

export function clearRecentTopics(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(RECENT_TOPICS_KEY);
    window.dispatchEvent?.(new Event(RECENT_TOPICS_CHANGE_EVENT));
  } catch { /* 存储不可用时仍可继续浏览。 */ }
}

// 保留旧导出以防其他地方引用
export const saveReadingState = saveToHistory;
export function getReadingState(): ReadingState | null {
  const h = getReadingHistory();
  return h[0] ?? null;
}
export const clearReadingState = clearReadingHistory;
