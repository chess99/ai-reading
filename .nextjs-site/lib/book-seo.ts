import type { BookDetail } from './books';

type SearchBook = Pick<BookDetail, 'author' | 'title' | 'content' | 'seoDescription' | 'shareDescription'>;

function openingText(content: string) {
  const lines = content.replace(/^\s*([\x60~]{3,})[^\n]*\n[\s\S]*?^\s*\1\s*$/gm, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .split(/\r?\n/);
  const paragraphs: string[] = [];
  for (const line of lines) {
    const text = line.trim()
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/<[^>]+>/g, '')
      .replace(/^>\s*/, '')
      .replace(/[*_\x60~]/g, '')
      .replace(/^(?:一句话总结|一句话概括)[：:]\s*/, '').trim();
    if (!text || /^(?:#|\||---|全书剧透|剧透提示|剧透提醒|剧透预警)/.test(text)) continue;
    if (/^(?:本文|下文|以下|全文|提示).{0,70}(?:剧透|情节|剧情|结局|谜底)/.test(text)) continue;
    paragraphs.push(text);
    if (paragraphs.join('').length >= 110) break;
  }
  const text = paragraphs.join(' ').replace(/\s+/g, ' ');
  if (text.length <= 140) return text;
  const start = Array.from(text).slice(0, 139).join('');
  const boundary = Math.max(start.lastIndexOf('。'), start.lastIndexOf('！'), start.lastIndexOf('？'));
  if (boundary >= 90) {
    const end = boundary + (/[”’」』]/.test(start.charAt(boundary + 1)) ? 2 : 1);
    return start.slice(0, end);
  }
  const clause = Math.max(start.lastIndexOf('，'), start.lastIndexOf('；'));
  return (clause >= 110 ? start.slice(0, clause) : start.trimEnd()) + '…';
}

export function bookSeo(book: SearchBook) {
  const authors = book.author.split(',');
  const byline = authors.length > 2 ? authors[0] + '等' : authors.join('、');
  const headline = `《${book.title}》${byline} · 书籍解读`;
  const description = book.seoDescription?.trim() || openingText(book.content) || book.shareDescription || headline;
  return { headline, description };
}
