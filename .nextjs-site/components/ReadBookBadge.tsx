'use client';

import { useEffect, useState } from 'react';
import { isBookRead } from '@/lib/reading-state';

export default function ReadBookBadge({ slug }: { slug?: string }) {
  const [read, setRead] = useState(false);

  useEffect(() => {
    if (!slug) {
      setRead(false);
      return;
    }
    const sync = () => setRead(isBookRead(slug));
    sync();
    window.addEventListener('ai-reading:read-books-change', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('ai-reading:read-books-change', sync);
      window.removeEventListener('storage', sync);
    };
  }, [slug]);

  if (!read) return null;

  return (
    <span className="rounded bg-brand/10 px-1.5 py-0.5 text-[11px] font-semibold text-brand">
      读过
    </span>
  );
}
