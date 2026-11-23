const DAY_MS = 24 * 60 * 60 * 1000;
const BEIJING_OFFSET_MS = 8 * 60 * 60 * 1000;

export const RECENT_BOOK_DAYS = 30;
export const RECENT_BOOK_FALLBACK_COUNT = 8;

function beijingDay(timestamp) {
  return Math.floor((timestamp + BEIJING_OFFSET_MS) / DAY_MS);
}

function getAvailableSortedBooks(books, now) {
  const today = beijingDay(now);
  return books
    .filter(book => Number.isFinite(book.addedAt) && beijingDay(book.addedAt) <= today)
    .sort((a, b) => b.addedAt - a.addedAt || a.slug.localeCompare(b.slug));
}

export function selectRecentBooks(books, now = Date.now()) {
  const today = beijingDay(now);
  const earliestDay = today - RECENT_BOOK_DAYS + 1;
  const availableBooks = getAvailableSortedBooks(books, now);
  const recentBooks = availableBooks.filter(book => beijingDay(book.addedAt) >= earliestDay);

  return recentBooks.length > 0
    ? recentBooks
    : availableBooks.slice(0, RECENT_BOOK_FALLBACK_COUNT);
}

export function selectRecentBookCandidates(books, now = Date.now()) {
  const today = beijingDay(now);
  const earliestDay = today - RECENT_BOOK_DAYS + 1;
  const availableBooks = getAvailableSortedBooks(books, now);
  const recentBooks = availableBooks.filter(book => beijingDay(book.addedAt) >= earliestDay);
  const fallbackBooks = availableBooks.slice(0, RECENT_BOOK_FALLBACK_COUNT);
  const seen = new Set(recentBooks.map(book => book.slug));
  const candidates = [...recentBooks];

  for (const book of fallbackBooks) {
    if (!seen.has(book.slug)) {
      seen.add(book.slug);
      candidates.push(book);
    }
  }

  return candidates;
}

export function getNextBeijingMidnight(now) {
  return (beijingDay(now) + 1) * DAY_MS - BEIJING_OFFSET_MS;
}
