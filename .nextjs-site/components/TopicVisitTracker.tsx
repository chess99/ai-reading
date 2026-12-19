'use client';

import { useEffect } from 'react';
import { recordTopicVisit } from '@/lib/reading-state';

export default function TopicVisitTracker({ slug }: { slug: string }) {
  useEffect(() => {
    recordTopicVisit(slug);
  }, [slug]);

  return null;
}
